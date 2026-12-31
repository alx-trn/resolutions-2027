// Jardin et bilan avec une année déjà entamée : node scripts/jardin.mjs <url> <dossier>
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const [url, out] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' })
const NOW = new Date('2027-05-12T10:00:00')
const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const seed = () => {
  const all = { kind: 'jours', days: [0, 1, 2, 3, 4, 5, 6] }, list = [['bouger', 'Marcher 30 minutes', 'Footprints', 1], ['dormir', 'Me coucher à heure fixe', 'Moon', 2], ['manger', 'Cuisiner maison', 'CookingPot', 3], ['esprit', 'Écrire quelques lignes', 'NotebookPen', 4], ['apprendre', 'Lire 20 pages', 'BookOpen', 1.5], ['argent', 'Faire le point sur mes dépenses', 'Receipt', 9], ['liens', 'Prendre des nouvelles d’un proche', 'MessageCircleHeart', 30], ['maison', 'Ranger 10 minutes', 'Home', 0]]
  const resolutions = Object.fromEntries(list.map(([domain, name, icon], i) => [`r${i}`, { id: `r${i}`, name, why: '', mini: 'Un tout petit pas', icon, domain, freq: all, since: '2027-01-01', order: i }]))
  const days = {}
  for (let i = 0; i < 131; i++) {
    const d = new Date(2027, 0, 1 + i), marks = {}
    list.forEach(([, , , n], k) => { if (n && Math.floor(i / n) !== Math.floor((i - 1) / n) && !(k === 5 && i > 110)) marks[`r${k}`] = 'fait' })
    days[key(d)] = { marks, plein: i % 9 === 0, mood: 1 + ((i * 7 + (i >> 3)) % 5), ...(i === 130 && { note: 'Une belle journée au soleil.' }) }
  }
  return JSON.stringify({ resolutions, days })
}
const run = async (name, w, h, theme, count = 8) => {
  const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(), errors = []
  p.setDefaultTimeout(6000); p.on('pageerror', e => errors.push(String(e)))
  await p.clock.install({ time: NOW })
  await p.addInitScript(([s, t]) => { if (!localStorage.getItem('resolutions-2027:donnees')) localStorage.setItem('resolutions-2027:donnees', s); localStorage.setItem('resolutions-2027:apparence', JSON.stringify(t)) }, [seed(), theme])
  const shot = async (n, full) => { await p.waitForTimeout(900); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} ${n} déborde`); await p.screenshot({ path: `${out}/p3-${n}-${name}.png`, fullPage: full }) }
  await p.goto(url + '#jardin'); await shot('jardin', true)
  assert.equal(await p.locator('.plot li').count(), count); assert.equal(await p.locator('.thirst').count(), 2)
  await p.click('.plot button >> nth=0'); await shot('plante'); await p.keyboard.press('Escape'); await p.waitForTimeout(450)
  await p.click('.tabs a:has-text(\"Bilan\")'); await shot('bilan', true)
  await p.click('text=Humeur >> nth=0'); await shot('humeur')
  await p.click('.days button >> nth=130'); await p.waitForTimeout(450)
  assert.equal(await p.inputValue('dialog[open] textarea'), 'Une belle journée au soleil.')
  await p.fill('dialog[open] textarea', 'Note modifiée'); await shot('jour'); await p.click('dialog[open] [aria-label=Fermer]')
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('resolutions-2027:donnees')).days['2027-05-11'])
  assert.equal((await saved()).note, 'Note modifiée')
  await p.waitForTimeout(450); await p.click('.days button >> nth=130'); await p.waitForTimeout(400); await p.click('.recap button >> nth=7'); assert.equal((await saved()).marks.r7, 'fait'); assert.equal((await saved()).note, 'Note modifiée')
  await p.keyboard.press('Escape'); await p.waitForTimeout(450)
  await p.click('.tabs a:has-text(\"Aujourd’hui\")'); await p.waitForTimeout(500); await p.click('.moods button >> nth=3'); await p.fill('.note textarea', 'Vite écrit'); await p.click('.tabs a:has-text(\"Jardin\")'); await p.waitForTimeout(600)
  assert.deepEqual(await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('resolutions-2027:donnees')).days['2027-05-12']; return [d.mood, d.note] }), [4, 'Vite écrit'])
  await p.click('.tabs a:has-text(\"Aujourd’hui\")'); await shot('jourj', true)
  assert.deepEqual(errors, []); await c.close(); return `${name} : ok`
}
const done = await Promise.allSettled([run('mobile', 390, 844, { theme: 'saisons' }), run('petit', 340, 700, { theme: 'foret' }), run('tablette', 820, 1100, { theme: 'saisons', season: 'automne' }), run('pc', 1360, 860, { theme: 'saisons', season: 'ete' })])
await b.close()
for (const r of done) console.log(r.status === 'fulfilled' ? r.value : r.reason.stack.slice(0, 700))
process.exitCode = done.some(r => r.status === 'rejected') ? 1 : 0
