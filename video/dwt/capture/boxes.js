(() => {
  const root = document.querySelector('[data-film=wtn]'); const r0 = root.getBoundingClientRect()
  const rel = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left - r0.left, r.top - r0.top, r.width, r.height].map((v) => Math.round(v * 10) / 10) }
  const byText = (s, sel = '*') => { const all = [...root.querySelectorAll(sel)].filter((e) => e.textContent.includes(s)); return all.sort((a, b) => a.textContent.length - b.textContent.length)[0] }
  const q = (s) => root.querySelector(s)
  return { w: r0.width, h: r0.height,
    needs: rel(byText('Needs a DEFRA receipt', 'div')), own: rel(byText('Received at our own permitted site', 'label')),
    ownBox: rel(q('label input[type=checkbox]')), site: rel(byText('Receiving site', 'div')),
    items: rel(byText('DEFRA waste items', 'p')), search: rel(q("input[placeholder^='Search code']")), list: rel(q('ul.absolute')),
    pick: rel([...root.querySelectorAll('ul.absolute li')][2]), chip: rel(byText('170904', 'span')), desc: rel(q('textarea')),
    weight: rel([...root.querySelectorAll('input')].find((i) => i.value === '7.36')), issues: rel(byText('required', 'ul')),
    summary: rel(byText('issue to fix', 'div') || byText('Waste items valid', 'div')), itemRow: rel(byText('Mixed · 7.36', 'div')),
    addItem: rel(byText('Add item', 'button')), fill: rel(byText('Fill from WTN', 'button')), sign: rel(byText('Sign off WTN (carrier)', 'button')),
    signed: rel(byText('Carrier signed by', 'p')), sub: rel(byText('DEFRA submission', 'div')), tid: rel(byText('Tracking ID', 'p')),
    badge: rel(byText('Submitted', 'span')), submit: rel(byText('Submit to DEFRA', 'button')) }
})()
