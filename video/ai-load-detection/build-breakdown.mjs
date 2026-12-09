// Runs the app's real Tip Scan engine (shared/lixTipScan) over scan.json's
// answer, so the video shows exactly what the yard screen would show.
//   node build-breakdown.mjs [path-to-Fleetlix-App]
import { registerHooks } from 'node:module'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const app = path.resolve(process.argv[2] ?? path.join(here, '../../../Fleetlix-App'))
const engine = path.join(app, 'shared/lixTipScan/index.ts')
if (!existsSync(engine)) { console.error(`Tip Scan engine not found at ${engine}`); process.exit(2) }

// The engine's imports are extensionless; point them at the .ts files.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && !path.extname(specifier) && context.parentURL) {
      const file = fileURLToPath(new URL(`${specifier}.ts`, context.parentURL))
      if (existsSync(file)) return { url: pathToFileURL(file).href, shortCircuit: true }
    }
    return next(specifier, context)
  },
})

const T = await import(pathToFileURL(engine).href)
const scan = JSON.parse(readFileSync(path.join(here, 'scan.json'), 'utf8'))

// The same defensive reader the Function uses on the model's JSON.
const read = T.readTipScan({
  visible: scan.answer.visible, quality: scan.answer.quality, summary: scan.answer.summary,
  materials: scan.answer.materials.map((m) => ({ material: m.key, percent: m.percent, confidence: m.confidence })),
  flags: scan.answer.flags ?? [],
})
if (!read.ok) { console.error('The answer in scan.json was refused by the reader:', read); process.exit(1) }

const materials = T.companyMaterials()
const est = T.estimate({ answer: read.answer, usual: null, materials })
const lines = T.fromEstimate(est)
const pct = T.displayPercents(lines.map((l) => l.shareBps))
const kg = T.spreadKg(lines.map((l) => l.shareBps), scan.job.netKg)
const out = {
  words: {
    title: T.TIP_WORDS.title, takePhoto: T.TIP_WORDS.takePhoto, chooseFromGallery: T.TIP_WORDS.chooseFromGallery,
    addAngle: T.TIP_WORDS.addAngle, materialBreakdown: T.TIP_WORDS.materialBreakdown, reading: T.TIP_WORDS.reading,
    byWeight: T.TIP_WORDS.byWeight, outcomeClean: T.TIP_WORDS.outcomeClean, outcomeContaminated: T.TIP_WORDS.outcomeContaminated,
    submit: T.TIP_WORDS.submit, button: T.TIP_WORDS.button,
  },
  coverage: T.coverageSentence({ visible: est.visible, usual: est.usual, stream: scan.job.stream }),
  footer: T.officeFooter(scan.job.netKg),
  flags: est.flags.map((f) => ({ kind: f.kind, key: f.key, sentence: T.flagSentence(f, materials.find((m) => m.key === f.key)?.name ?? f.key, scan.job.stream) })),
  lines: lines.map((l, i) => ({
    key: l.key, name: l.name, percent: pct[i], kg: kg ? kg[i] : null, tag: T.lineTag(l),
    volume: T.volumeSentence(l.seenVolumeBps), flag: T.lineFlagLabel(l.flag, scan.job.stream),
  })),
}
writeFileSync(path.join(here, 'breakdown.generated.json'), JSON.stringify(out, null, 2) + '\n')
console.log(out.coverage)
for (const l of out.lines) console.log(`${String(l.percent).padStart(3)}%  ${String(l.kg).padStart(5)} kg  ${l.name}  (${l.volume})`)
