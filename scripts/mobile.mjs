// Version téléphone : node scripts/mobile.mjs <url> <dossier>
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const [url, out] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' })
const seed = () => {
  const Real = Date, gap = new Real(2027, 4, 12, 10) - Real.now(); window.Date = class extends Real { constructor(...a) { a.length ? super(...a) : super(Real.now() + gap) } static now() { return Real.now() + gap } }
  if (localStorage.getItem('resolutions-2027:donnees')) return
  const list = [['bouger', 'Marcher 30 minutes', 'Footprints', 1], ['dormir', 'Me coucher à heure fixe', 'Moon', 2], ['apprendre', 'Lire 20 pages', 'BookOpen', 3], ['manger', 'Cuisiner maison', 'CookingPot', 4], ['esprit', 'Écrire quelques lignes', 'NotebookPen', 40]]
  const resolutions = Object.fromEntries(list.map(([domain, name, icon], i) => ['r' + i, { id: 'r' + i, name, icon, domain, order: i + 1, why: 'Pour me sentir bien.', mini: 'Un petit pas', freq: { kind: 'jours', days: [0, 1, 2, 3, 4, 5, 6] }, since: '2027-01-01' }])), days = {}
  for (let i = 0; i < 131; i++) { const d = new Real(2027, 0, 1 + i), marks = {}; list.forEach(([, , , n], j) => { if (i % n === 0) marks['r' + j] = 'fait' }); days[`2027-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`] = { marks, plein: i % 9 === 0, mood: 1 + (i * 7 + (i >> 3)) % 5 } }
  localStorage.setItem('resolutions-2027:donnees', JSON.stringify({ resolutions, days }))
}
const run = async (name, w, h, theme, reduce) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, reducedMotion: reduce ? 'reduce' : 'no-preference' }), p = await c.newPage(), errors = []
  await c.addInitScript(t => localStorage.getItem('resolutions-2027:apparence') ?? localStorage.setItem('resolutions-2027:apparence', JSON.stringify(t)), theme); await c.addInitScript(seed)
  p.setDefaultTimeout(8000); p.on('pageerror', e => errors.push(String(e)))
  const cdp = await c.newCDPSession(p), wait = t => p.waitForTimeout(t)
  const shot = async n => { await wait(600); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${n} déborde`); await p.screenshot({ path: `${out}/m-${n}-${name}.png` }) }
  const tab = async t => { await p.tap(`.tabs a:has-text("${t}")`); await wait(600) }
  const swipe = async (sel, dx, before) => {
    await p.locator(sel).evaluate(e => e.scrollIntoView({ block: 'center' })); await wait(300)
    const r = await p.locator(sel).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2, at = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
    await at('touchStart', x); for (let i = 1; i <= 10; i++) { await at('touchMove', x + dx * i / 10); await wait(16) } await before?.(); await at('touchEnd'); await wait(700)
  }
  await p.goto(url)
  if (reduce) { // l'appareil réduit les animations : on les propose, une fois
    assert.ok(await p.evaluate(() => 'calme' in document.documentElement.dataset)); await p.waitForSelector('text=Ton appareil réduit les animations.'); await shot('proposition'); await p.tap('text=Les activer'); await wait(300)
    assert.ok(!await p.evaluate(() => 'calme' in document.documentElement.dataset)); await p.reload(); await wait(700); assert.equal(await p.locator('.toast').count(), 0); assert.ok(!await p.evaluate(() => 'calme' in document.documentElement.dataset))
  }
  await shot('accueil')
  const row = n => `.action:has-text("${n}") .action-row`, is = async (n, cls) => assert.ok((await p.locator(`.action:has-text("${n}")`).getAttribute('class')).includes(cls), `${n} ${cls}`)
  await swipe(row('Marcher'), 150, () => p.screenshot({ path: `${out}/m-geste-${name}.png` })); await is('Marcher', 'fait'); assert.equal(await p.locator('.action [aria-expanded=true]').count(), 0)
  await swipe(row('Lire'), 30); assert.ok(!(await p.locator('.action:has-text("Lire")').getAttribute('class')).includes('fait'), 'petit geste sans effet')
  await swipe(row('Cuisiner'), -150); await is('Cuisiner', 'joker'); await p.tap('.toast button'); await wait(500); assert.ok(!(await p.locator('.action:has-text("Cuisiner")').getAttribute('class')).includes('joker'))
  await p.tap('.check[aria-label="Lire 20 pages"]'); await wait(500); await is('Lire', 'fait'); await p.tap('.action-main:has-text("Coucher")'); await shot('actions')
  await p.evaluate(() => scrollTo(0, 1e5)); await shot('humeur')
  await tab('Résolutions'); await shot('resolutions'); await p.tap('.segmented >> text=Catalogue'); await shot('catalogue')
  await tab('Jardin'); await shot('jardin'); await p.evaluate(() => scrollTo(0, 1e5)); await shot('decorations')
  await tab('Bilan'); assert.equal(await p.locator('.month-nav [aria-current]').getAttribute('aria-label'), 'mai'); await shot('bilan')
  await p.tap('.month-nav button >> nth=1'); await wait(900); assert.equal(await p.locator('.month-nav [aria-current]').getAttribute('aria-label'), 'février'); await p.tap('.segmented >> text=Humeur'); await p.evaluate(() => scrollTo(0, 330)); await shot('fevrier')
  await p.tap('.months .card:nth-child(2) button >> nth=9'); await p.waitForSelector('.sheet[open] h2:has-text("10 février")'); await shot('jour'); await p.keyboard.press('Escape'); await wait(400)
  await p.tap('.plus'); await shot('menu'); await p.tap('text=Changer d’ambiance'); await shot('ambiance')
  assert.deepEqual(errors, []); await c.close(); return `${name} : ok`
}
const done = await Promise.allSettled([run('petit', 340, 640, { theme: 'foret' }), run('moyen', 390, 844, { theme: 'saisons', season: 'hiver' }, true), run('grand', 430, 932, { theme: 'saisons', season: 'ete', effects: false }), run('melange', 375, 740, { theme: 'melange' })])
await b.close()
for (const r of done) console.log(r.status === 'fulfilled' ? r.value : r.reason.stack.slice(0, 700))
process.exitCode = done.some(r => r.status === 'rejected') ? 1 : 0
