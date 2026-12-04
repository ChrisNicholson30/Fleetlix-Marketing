// A throwaway fake Supabase for capturing real app screens with made-up data.
// Speaks just enough PostgREST + GoTrue for the app to render. Never talks to
// a real project: the app is pointed here and every other host is blocked.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const DIR = path.dirname(fileURLToPath(import.meta.url))
const TYPES = process.env.FLEETLIX_TYPES ?? path.resolve(DIR, '../../../../Fleetlix-App/app/src/types/supabase.ts')
const PORT = Number(process.env.MOCK_PORT ?? 54321)
const LOG = process.env.MOCK_LOG ?? path.join(DIR, 'requests.log')

// ── Column defaults from the generated types ─────────────────────────────────
const src = fs.readFileSync(TYPES, 'utf8')
const COLS = {}
for (const m of src.matchAll(/\n      (\w+): \{\n        Row: \{\n([\s\S]*?)\n        \}/g)) {
  const cols = {}
  for (const line of m[2].split('\n')) {
    const c = line.match(/^\s+(\w+)\??: (.+)$/)
    if (!c) continue
    const ty = c[2].trim()
    let v
    if (/\| null$/.test(ty)) v = null
    else if (ty === 'string') v = ''
    else if (ty === 'number') v = 0
    else if (ty === 'boolean') v = false
    else if (ty.endsWith('[]')) v = []
    else if (ty === 'Json') v = {}
    else v = null
    cols[c[1]] = v
  }
  COLS[m[1]] = cols
}
const fill = (table, row) => ({ ...(COLS[table] ?? {}), ...row })

let F = {}
let AS = 'office'
let PHASE = 'start'
async function loadFixtures() {
  const mod = await import(pathToFileURL(path.join(DIR, 'fixtures.mjs')).href + '?t=' + Date.now())
  F = typeof mod.default === 'function' ? mod.default(PHASE) : mod.default
}
await loadFixtures()
const rowsOf = (table) => (F.tables?.[table] ?? []).map((r) => fill(table, r))

// ── PostgREST-ish filtering ──────────────────────────────────────────────────
function parseList(v) { return v.replace(/^\(|\)$/g, '').split(',').map((s) => s.replace(/^"|"$/g, '')) }
function test(val, op, arg) {
  const s = val == null ? null : String(val)
  switch (op) {
    case 'eq': return s === arg
    case 'neq': return s !== arg
    case 'in': return parseList(arg).includes(s)
    case 'is': return arg === 'null' ? val == null : arg === 'true' ? val === true : arg === 'false' ? val === false : true
    case 'gte': return s != null && s >= arg
    case 'lte': return s != null && s <= arg
    case 'gt': return s != null && s > arg
    case 'lt': return s != null && s < arg
    case 'ilike': case 'like': {
      const re = new RegExp('^' + arg.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/[*%]/g, '.*') + '$', 'i')
      return s != null && re.test(s)
    }
    case 'cs': return Array.isArray(val) && parseList(arg.replace(/^\{|\}$/g, '')).every((x) => val.includes(x))
    case 'ov': return Array.isArray(val) && parseList(arg.replace(/^\{|\}$/g, '')).some((x) => val.includes(x))
    default: return true
  }
}
const RESERVED = new Set(['select', 'order', 'limit', 'offset', 'or', 'and', 'on_conflict', 'columns'])
function applyFilters(rows, params) {
  let out = rows
  for (const [k, raw] of params) {
    if (RESERVED.has(k) || k.includes('.')) continue
    const neg = raw.startsWith('not.')
    const v = neg ? raw.slice(4) : raw
    const i = v.indexOf('.')
    if (i < 0) continue
    const op = v.slice(0, i), arg = v.slice(i + 1)
    out = out.filter((r) => { if (!(k in r)) return true; const ok = test(r[k], op, arg); return neg ? !ok : ok })
  }
  for (const orv of params.getAll('or')) {
    const inner = orv.replace(/^\(|\)$/g, '')
    const conds = splitTop(inner)
    out = out.filter((r) => conds.some((c) => {
      if (/^(and|or)\(/.test(c)) return true
      const m = c.match(/^([\w>-]+)\.(not\.)?(\w+)\.(.*)$/)
      if (!m) return true
      const [, k, neg, op, arg] = m
      if (!(k in r)) return true
      const ok = test(r[k], op, arg)
      return neg ? !ok : ok
    }))
  }
  const order = params.get('order')
  if (order) {
    const [col, dir] = order.split(',')[0].split('.')
    out = [...out].sort((a, b) => (a[col] > b[col] ? 1 : a[col] < b[col] ? -1 : 0) * (dir === 'desc' ? -1 : 1))
  }
  const offset = Number(params.get('offset') ?? 0)
  const limit = params.get('limit') ? Number(params.get('limit')) : undefined
  return out.slice(offset, limit != null ? offset + limit : undefined)
}

// Embedded selects: alias:table!hint(cols) → attach a related row or rows.
function splitTop(sel) {
  const parts = []; let depth = 0, cur = ''
  for (const ch of sel) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) { parts.push(cur); cur = '' } else cur += ch
  }
  if (cur) parts.push(cur)
  return parts.map((p) => p.trim()).filter(Boolean)
}
const singular = (t) => t.replace(/ies$/, 'y').replace(/s$/, '')
function embed(table, rows, select) {
  if (!select) return rows
  const parts = splitTop(select).filter((p) => p.includes('('))
  if (!parts.length) return rows
  return rows.map((row) => {
    const r = { ...row }
    for (const p of parts) {
      const m = p.match(/^(?:(\w+):)?(\w+)(?:!([\w]+))?(?:!inner)?\((.*)\)$/s)
      if (!m) continue
      const [, alias, rel, hint, inner] = m
      const name = alias ?? rel
      const related = rowsOf(rel)
      const keys = [hint, alias, singular(rel), singular(rel) + '_id', rel].filter(Boolean)
      const fk = keys.find((k) => k in row && typeof row[k] === 'string' && related.some((x) => x.id === row[k]))
      if (fk) { r[name] = embed(rel, related.filter((x) => x.id === row[fk]), inner)[0] ?? null; continue }
      const back = [singular(table), singular(table) + '_id', table].find((k) => related.some((x) => x[k] === row.id))
      if (back) r[name] = embed(rel, related.filter((x) => x[back] === row.id), inner)
      else r[name] = F.embedDefault?.[`${table}.${name}`] ?? (/s$/.test(rel) && !alias ? [] : null)
    }
    return r
  })
}

// ── Auth ─────────────────────────────────────────────────────────────────────
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
function jwt(user) {
  return `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: user.id, role: 'authenticated', aud: 'authenticated', email: user.email, exp: 4102444800, iat: 1764720000, session_id: 'ses_film' })}.c2ln`
}
export function sessionFor(user) {
  return { access_token: jwt(user), refresh_token: 'film-refresh', token_type: 'bearer', expires_in: 3600 * 24 * 365 * 10, expires_at: 4102444800, user }
}

// ── Server ───────────────────────────────────────────────────────────────────
const log = fs.createWriteStream(LOG, { flags: 'a' })
function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Expose-Headers': 'Content-Range', ...headers })
  res.end(body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body))
}
const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Max-Age': '86400' })
    return res.end()
  }
  const url = new URL(req.url, 'http://x')
  let body = ''
  for await (const ch of req) body += ch
  const user = F.users?.[AS] ?? F.user
  if (url.pathname === '/__reload') { PHASE = url.searchParams.get('phase') ?? 'start'; await loadFixtures(); AS = url.searchParams.get('as') ?? 'office'; return send(res, 200, { ok: true, as: AS }) }

  if (url.pathname.startsWith('/auth/v1/')) {
    log.write(`${req.method} ${url.pathname}\n`)
    if (url.pathname === '/auth/v1/user') return send(res, 200, user)
    if (url.pathname === '/auth/v1/token') return send(res, 200, sessionFor(user))
    if (url.pathname.startsWith('/auth/v1/factors') || url.pathname.includes('mfa')) return send(res, 200, { all: [], totp: [], phone: [] })
    return send(res, 200, {})
  }

  if (url.pathname.startsWith('/rest/v1/rpc/')) {
    const fn = url.pathname.slice('/rest/v1/rpc/'.length)
    let args = {}
    try { args = body ? JSON.parse(body) : Object.fromEntries(url.searchParams) } catch {}
    const h = F.rpc?.[fn]
    const out = typeof h === 'function' ? h(args, AS) : (h && typeof h === 'object' && !Array.isArray(h) && h.__by ? h.__by[AS] : h)
    log.write(`RPC ${fn} ${JSON.stringify(args).slice(0, 160)} -> ${out === undefined ? 'UNSET' : 'set'}\n`)
    if (out && out.__error) return send(res, 400, { code: 'P0001', message: out.__error })
    return send(res, 200, out === undefined ? null : out)
  }

  if (url.pathname.startsWith('/rest/v1/')) {
    const table = url.pathname.slice('/rest/v1/'.length)
    const accept = req.headers.accept ?? ''
    const prefer = req.headers.prefer ?? ''
    if (req.method === 'GET' || req.method === 'HEAD') {
      const all = rowsOf(table)
      const rows = embed(table, applyFilters(all, url.searchParams), url.searchParams.get('select'))
      log.write(`GET ${table} ${decodeURIComponent(url.search).slice(0, 220)} -> ${rows.length}${F.tables?.[table] ? '' : ' (no fixture)'}\n`)
      const range = `0-${Math.max(0, rows.length - 1)}/${rows.length}`
      if (accept.includes('vnd.pgrst.object')) {
        if (rows.length === 1 || (rows.length > 1)) return send(res, 200, req.method === 'HEAD' ? undefined : rows[0], { 'Content-Range': range })
        return send(res, 406, { code: 'PGRST116', details: 'The result contains 0 rows', hint: null, message: 'JSON object requested, multiple (or no) rows returned' })
      }
      return send(res, 200, req.method === 'HEAD' ? undefined : rows, { 'Content-Range': range })
    }
    // Writes: echo back what was sent, as rows.
    log.write(`${req.method} ${table} ${body.slice(0, 200)}\n`)
    let payload = []
    try { payload = body ? JSON.parse(body) : [] } catch {}
    const arr = (Array.isArray(payload) ? payload : [payload]).map((r) => fill(table, { id: 'film-' + Math.random().toString(36).slice(2, 10), ...r }))
    if (!prefer.includes('return=representation')) return send(res, 204)
    if (accept.includes('vnd.pgrst.object')) return send(res, 200, arr[0] ?? {})
    return send(res, 200, arr)
  }

  if (url.pathname.startsWith('/storage/v1/') || url.pathname.startsWith('/functions/v1/')) {
    log.write(`OTHER ${req.method} ${url.pathname}\n`)
    return send(res, 404, { message: 'not in the film' })
  }
  log.write(`UNKNOWN ${req.method} ${url.pathname}\n`)
  send(res, 404, { message: 'unknown' })
})
server.listen(PORT, '127.0.0.1', () => console.log(`mock supabase on ${PORT}`))
