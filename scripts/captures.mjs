// Captures d'écran de contrôle : node scripts/captures.mjs <url> <dossier>
import { chromium } from 'playwright-core'
const [url, out] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' })
const errors = []
const shot = async (name, w, h, hash, s, act) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800 })
  await c.addInitScript(v => localStorage.setItem('resolutions-2027:apparence', v), JSON.stringify(s))
  const p = await c.newPage()
  p.on('pageerror', e => errors.push(name + ' ' + e)); p.on('console', m => m.type() === 'error' && errors.push(name + ' ' + m.text()))
  await p.goto(url + hash); await p.waitForTimeout(3200)
  if (act) { await act(p); await p.waitForTimeout(700) }
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  if (over > 0) errors.push(`${name} déborde de ${over}px`)
  await p.screenshot({ path: `${out}/${name}.png` }); await c.close()
}
const sizes = [['mobile', 390, 844], ['tablette', 820, 1100], ['pc', 1360, 860]]
for (const season of ['hiver', 'printemps', 'ete', 'automne']) for (const [n, w, h] of sizes) await shot(`${season}-${n}`, w, h, '', { theme: 'saisons', season })
for (const theme of ['melange', 'lavande', 'foret', 'menthe']) for (const [n, w, h] of [sizes[0], sizes[2]]) await shot(`${theme}-${n}`, w, h, '', { theme })
const open = async p => { await p.click('.plus'); await p.click('text=Changer d’ambiance') }
for (const [n, w, h] of sizes) { await shot(`feuille-${n}`, w, h, '', {}, open); await shot(`bilan-${n}`, w, h, '#bilan', {}) }
await shot('menu-mobile', 360, 740, '#jardin', { theme: 'melange' }, p => p.click('.plus'))
await b.close()
console.log(errors.length ? errors.join('\n') : 'Aucune erreur')
