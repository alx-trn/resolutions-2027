// Interactions : node scripts/interactions.mjs <url> <dossier>
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const [url, out] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' })
const NAMES = ['Lire 20 pages', 'Marcher 30 minutes', 'Boire assez d’eau', 'Cuisiner maison']
const seed = () => {
  const mk = (id, name, icon, domain, order) => ({ id, name, icon, domain, order, why: 'Pour me sentir bien.', mini: 'Un petit pas', freq: { kind: 'jours', days: [0, 1, 2, 3, 4, 5, 6] }, since: '2027-05-01' })
  const list = [mk('a', 'Lire 20 pages', 'BookOpen', 'apprendre', 1), mk('b', 'Marcher 30 minutes', 'Footprints', 'bouger', 2), mk('c', 'Boire assez d’eau', 'GlassWater', 'manger', 3), mk('d', 'Cuisiner maison', 'CookingPot', 'manger', 4)]
  const days = {}
  for (let i = 1; i < 12; i++) days[`2027-05-${String(i).padStart(2, '0')}`] = { marks: { c: 'fait', ...(i > 8 && { b: 'fait' }) }, plein: false }
  if (!localStorage.getItem('resolutions-2027:donnees')) localStorage.setItem('resolutions-2027:donnees', JSON.stringify({ resolutions: Object.fromEntries(list.map(r => [r.id, r])), days }))
}
const run = async (name, w, h, theme) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800 })
  await c.addInitScript(t => localStorage.setItem('resolutions-2027:apparence', JSON.stringify(t)), theme); await c.addInitScript(seed)
  // On décale seulement la date : l'horloge de Playwright figerait aussi les animations.
  await c.addInitScript(() => { const Real = Date, gap = new Real(2027, 4, 12, 10) - Real.now(); window.Date = class extends Real { constructor(...a) { a.length ? super(...a) : super(Real.now() + gap) } static now() { return Real.now() + gap } } })
  const p = await c.newPage(), errors = []
  p.setDefaultTimeout(8000); p.on('pageerror', e => errors.push(String(e))); p.on('console', m => m.type() === 'error' && errors.push(m.text()))
  const wait = t => p.waitForTimeout(t)
  const shot = async n => { assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} ${n} déborde`); await p.screenshot({ path: `${out}/p4-${n}-${name}.png` }) }
  const order = async () => (await p.locator('.mine h2').allTextContents()).map(n => NAMES.indexOf(n)).join('')
  const saved = () => p.evaluate(() => Object.values(JSON.parse(localStorage.getItem('resolutions-2027:donnees')).resolutions).sort((x, y) => x.order - y.order).map(r => 'abcd'.indexOf(r.id)).join(''))
  await p.goto(url + '#resolutions'); await wait(600); await shot('liste'); assert.equal(await order(), '0123')
  // Tri animé
  await p.click('.sorting >> text=Série'); await wait(600); assert.equal(await order(), '2103'); assert.equal(await p.locator('.grip').count(), 0); await shot('serie')
  await p.click('.sorting >> text=Domaine'); await wait(600); assert.equal(await order(), '0123'); await p.reload(); await wait(500)
  assert.ok(await p.locator('.sorting .on:has-text("Domaine")').isVisible()); await p.click('.sorting >> text=Mon ordre'); await wait(500)
  // Glisser-déposer, puis annulation
  const center = async l => { const r = await l.boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2] }
  const grips = p.locator('.grip'), [x, y] = await center(grips.nth(0)), [x2, y2] = await center(grips.nth(2))
  await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + (x2 - x) / 2, y + (y2 - y) / 2, { steps: 12 }); await shot('deplacement'); await p.mouse.move(x2, y2 + 12, { steps: 12 }); await wait(150); await p.mouse.up(); await wait(600)
  const moved = await order(); assert.notEqual(moved, '0123'); assert.equal(await saved(), moved); await shot('ordre')
  await p.click('.toast button'); await wait(250); await shot('annulation'); await wait(400); assert.equal(await order(), '0123'); assert.equal(await saved(), '0123')
  // Clavier
  await p.locator('.mine > li').first().focus(); for (const k of ['Space', 'ArrowDown', 'Space']) { await p.keyboard.press(k); await wait(250) }
  await wait(1000); assert.equal(await saved(), w > 1100 ? '1203' : '1023'); // en grille, la flèche descend d'une ligne
  await p.click('.toast button'); await wait(500)
  // Suppression annulée : la carte revient à sa place
  await p.click('.expand:has-text("Marcher")'); await wait(500); await shot('carte'); await p.click('text=Supprimer'); await wait(500); assert.equal(await order(), '023')
  await p.click('.toast button'); await wait(300); await shot('retour'); await wait(500); assert.equal(await order(), '0123')
  const lefts = await p.locator('.mine .card').evaluateAll(l => l.map(e => e.getBoundingClientRect().left)); assert.ok(lefts[1] >= lefts[0], 'carte revenue à sa place')
  // Sens du glissement et feuille interrompue
  await p.click('.segmented >> text=Catalogue'); await wait(90); await p.click('.segmented >> text=En cours'); await wait(600); assert.equal(await p.locator('.mine').count(), 1)
  await p.click('.segmented >> text=Catalogue'); await wait(500); await p.click('.idea.own'); await wait(500)
  if (w < 720) {
    const [hx, hy] = await center(p.locator('.sheet[open] header h2')), top = () => p.locator('.sheet[open]').evaluate(e => e.getBoundingClientRect().top), t0 = await top()
    await p.mouse.move(hx, hy); await p.mouse.down(); await p.mouse.move(hx, hy + 70, { steps: 8 }); assert.ok(await top() > t0 + 40); await wait(120); await p.mouse.up(); await wait(700); assert.ok(Math.abs(await top() - t0) < 2)
    await p.mouse.move(hx, hy); await p.mouse.down(); await p.mouse.move(hx, hy + 260, { steps: 8 }); await p.mouse.up(); await wait(700)
  } else await p.keyboard.press('Escape')
  await wait(400); assert.equal(await p.locator('.sheet[open]').count(), 0)
  // Boutons aimantés, puis menu ouvert et refermé en plein mouvement
  const plus = p.locator('.plus')
  if (w > 1100) {
    const pulled = async (sel, dx, min) => { const l = p.locator(sel).first(), [bx, by] = await center(l); await p.mouse.move(bx + dx, by); await wait(550); const at = (await center(l))[0]; assert.ok(at > bx + min, `aimant ${sel}`); await p.mouse.move(w - 3, h - 3); await wait(550); assert.ok(Math.abs((await center(l))[0] - bx) < 1, `retour ${sel}`) }
    await pulled('.plus', 45, 5); await pulled('.idea:not(:disabled)', 60, 2); await pulled('.segmented label:has-text("En cours")', 15, 2); await pulled('.chips label:has-text("Dormir")', 15, 2)
    await p.click('.segmented >> text=En cours'); await wait(500); await pulled('.btn.add', 60, 5); await p.click('.expand:has-text("Lire")'); await wait(500); await pulled('.btn:has-text("Modifier")', 40, 5)
  }
  await plus.click(); await wait(60); await plus.click(); await wait(60); await plus.click(); await wait(600); assert.equal(await p.locator('#actions li button').count(), 3 - (await p.locator('#actions').getByText('compte').count() ? 0 : 1)); await shot('menu'); await p.keyboard.press('Escape')
  await p.click('.tabs a:has-text(\"Aujourd’hui\")'); await wait(500); await p.click('.week li:nth-child(1) button'); await wait(600); assert.equal(await p.locator('.actions h2').count(), 1); await shot('lundi')
  assert.deepEqual(errors, []); await c.close(); return `${name} : ok`
}
const done = await Promise.allSettled([run('mobile', 390, 844, { theme: 'melange' }), run('petit', 340, 700, { theme: 'foret' }), run('tablette', 820, 1100, { theme: 'saisons', season: 'automne' }), run('pc', 1360, 860, { theme: 'saisons', season: 'printemps' })])
await b.close()
for (const r of done) console.log(r.status === 'fulfilled' ? r.value : r.reason.stack.slice(0, 700))
process.exitCode = done.some(r => r.status === 'rejected') ? 1 : 0
