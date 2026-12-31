// Hors-ligne et mises à jour : node scripts/hors-ligne.mjs <dossier construit> <dossier des captures>
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
const [dist, out] = process.argv.slice(2), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' }
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' })
const run = async (name, w, h, theme) => {
  // Chaque appareil a son propre serveur, qu'on coupe vraiment.
  const root = mkdtempSync(join(tmpdir(), 'site-')); cpSync(dist, root, { recursive: true })
  let up = true
  const server = createServer((q, r) => {
    if (!up) return q.socket.destroy()
    const f = new URL(q.url, 'http://x').pathname.replace(/^\/app\//, '') || 'index.html'
    try { const body = readFileSync(join(root, f)); r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'text/plain', 'cache-control': 'max-age=600' }).end(body) } catch { r.writeHead(404).end() }
  })
  await new Promise(f => server.listen(0, f))
  const url = `http://localhost:${server.address().port}/app/`
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800 }), p = await c.newPage(), errors = []
  await c.addInitScript(t => location.protocol === 'http:' && localStorage.setItem('resolutions-2027:apparence', JSON.stringify(t)), theme)
  p.setDefaultTimeout(8000); p.on('pageerror', e => errors.push(String(e)))
  const shot = async n => { await p.waitForTimeout(600); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${n} déborde`); await p.screenshot({ path: `${out}/p5-${n}-${name}.png` }) }
  const cut = async v => { up = !v; if (v) server.closeAllConnections(); await c.setOffline(v) }
  await p.goto(url); await p.evaluate(() => navigator.serviceWorker.ready)
  const cdp = await c.newCDPSession(p)
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors'); assert.deepEqual(installabilityErrors.filter(e => e.errorId !== 'in-incognito'), [])
  assert.equal(await p.evaluate(() => document.querySelector('meta[name=theme-color]').content), await p.evaluate(v => getComputedStyle(document.documentElement).getPropertyValue(v).trim(), w < 720 ? '--sky-1' : '--bg'))
  await p.click('.plus'); await shot('menu'); await p.click('text=Installer l’app'); await p.waitForSelector('text=fonctionne déjà hors-ligne'); await shot('installer'); await p.keyboard.press('Escape'); await p.waitForTimeout(400)
  await p.click('text=Choisir mes résolutions'); await p.click('.idea:has-text("Lire 20 pages")'); await p.click('text=Ajouter à mes résolutions'); await p.waitForTimeout(400)
  await cut(true); await p.waitForSelector('text=Tu es hors-ligne'); await shot('coupure')
  await p.goto('about:blank'); await p.goto(url); await p.click('.check[aria-label="Lire 20 pages"]'); await p.waitForTimeout(400)
  for (const t of ['Résolutions', 'Jardin', 'Bilan', 'Aujourd’hui']) { await p.click(`.tabs a:has-text("${t}")`); await p.waitForTimeout(450) }
  await p.reload(); await p.waitForSelector('.check[aria-checked="true"]'); assert.ok(await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].some(f => f.status === 'loaded') })); await shot('sans-reseau')
  // Nouvelle version : elle attend l'accord, puis remplace l'ancienne sans perdre les données.
  await cut(false)
  writeFileSync(join(root, 'index.html'), readFileSync(join(root, 'index.html'), 'utf8').replace('<title>Résolutions 2027', '<title>Version suivante'))
  writeFileSync(join(root, 'sw.js'), readFileSync(join(root, 'sw.js'), 'utf8').replace(/PREFIX \+ '\w+'/, "PREFIX + 'suivante'"))
  await p.reload(); await p.waitForSelector('text=Nouvelle version prête.'); assert.equal(await p.title(), 'Résolutions 2027'); await shot('mise-a-jour')
  await Promise.all([p.waitForEvent('load'), p.click('text=Mettre à jour')]); await p.waitForFunction(() => document.title === 'Version suivante')
  assert.ok(await p.locator('.check[aria-checked="true"]').isVisible()); await p.waitForFunction(async () => (await caches.keys()).join() === 'resolutions-2027-suivante')
  assert.deepEqual(errors, []); await c.close(); server.close(); return `${name} : ok`
}
const done = await Promise.allSettled([run('mobile', 390, 844, { theme: 'melange' }), run('petit', 340, 700, { theme: 'foret' }), run('tablette', 820, 1100, { theme: 'menthe' }), run('pc', 1360, 860, { theme: 'saisons', season: 'hiver' })])
await b.close()
for (const r of done) console.log(r.status === 'fulfilled' ? r.value : r.reason.stack.slice(0, 700))
process.exit(done.some(r => r.status === 'rejected') ? 1 : 0)
