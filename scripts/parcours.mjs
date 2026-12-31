// Parcours complet : node scripts/parcours.mjs <url> <dossier>
// Servir l'app en http : avec file://, Chrome peut perdre localStorage au rechargement.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const [url, out] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' })
const run = async (name, w, h, theme) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800 })
  await c.addInitScript(t => localStorage.setItem('resolutions-2027:apparence', JSON.stringify(t)), theme)
  const p = await c.newPage(), errors = []
  p.setDefaultTimeout(9000)
  p.on('pageerror', e => errors.push(String(e))); p.on('console', m => m.type() === 'error' && errors.push(m.text()))
  const shot = async n => { await p.waitForTimeout(700); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} ${n} déborde`); await p.screenshot({ path: `${out}/p2-${n}-${name}.png` }) }
  const drops = () => p.textContent('.level p .sr, .today-level .sr')
  await p.goto(url)
  await p.click('text=Choisir mes résolutions')
  await shot('catalogue')
  for (const n of ['Lire 20 pages', 'Marcher 30 minutes', 'Boire assez d’eau', 'Faire du renforcement']) {
    await p.click(`.idea:has-text("${n}")`)
    if (n === 'Lire 20 pages') { await p.fill('#pourquoi', 'Retrouver le plaisir de lire le soir.'); await shot('editeur') }
    await p.click('text=Ajouter à mes résolutions'); await p.waitForTimeout(420)
  }
  assert.ok(await p.locator('.idea:has-text("Lire 20 pages")').isDisabled())
  await p.click('.idea.own'); await p.click('text=Ajouter à mes résolutions'); assert.ok(await p.locator('.error').isVisible())
  await p.keyboard.press('Escape'); await p.waitForTimeout(420)
  await p.click('.tabs a:has-text(\"Aujourd’hui\")'); await p.waitForTimeout(500)
  assert.equal(await p.locator('.action').count(), 4)
  const check = n => p.click(`.check[aria-label="${n}"]`)
  await check('Lire 20 pages'); await p.waitForTimeout(500)
  assert.equal(await drops(), '10')
  assert.equal(await p.locator('.action strong').nth(2).textContent(), 'Lire 20 pages')
  await shot('jour')
  await p.click('.action-main:has-text("Boire")'); await p.click('text=Utiliser un joker'); await p.waitForTimeout(400)
  await check('Marcher 30 minutes'); await p.waitForTimeout(250); await p.screenshot({ path: `${out}/p2-complet-${name}.png` })
  assert.equal(await drops(), '30'); assert.ok(await p.locator('h2:has-text("Journée complète")').isVisible())
  await p.click('.toast button'); await p.waitForTimeout(400)
  assert.equal(await drops(), '20', 'annuler le joker rouvre la journée')
  await p.reload(); assert.equal(await drops(), '20')
  await p.click('.tabs a:has-text(\"Résolutions\")'); await p.waitForTimeout(500)
  await p.click('.segmented >> text=En cours'); await p.click('.expand:has-text("Lire")'); await shot('liste')
  await p.click('text=Supprimer'); await p.waitForTimeout(500); assert.equal(await p.locator('.mine > li').count(), 3)
  await p.click('.toast button'); await p.waitForTimeout(500); assert.equal(await p.locator('.mine > li').count(), 4)
  assert.deepEqual(errors, []); await c.close(); return `${name} : ok`
}
const done = await Promise.allSettled([
  run('mobile', 390, 844, { theme: 'saisons', season: 'hiver' }), run('petit', 340, 700, { theme: 'foret' }),
  run('tablette', 820, 1100, { theme: 'melange' }), run('pc', 1360, 860, { theme: 'saisons', season: 'printemps' })])
await b.close()
for (const r of done) console.log(r.status === 'fulfilled' ? r.value : r.reason.stack.slice(0, 900))
process.exitCode = done.some(r => r.status === 'rejected') ? 1 : 0
