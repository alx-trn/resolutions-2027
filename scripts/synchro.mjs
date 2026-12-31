// Deux appareils sur les émulateurs Firebase : node scripts/synchro.mjs <url> <dossier>
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const [url, out] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' })
const errors = []
const device = async (w, h, sw = 'block') => {
  const c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: sw }), p = await c.newPage()
  p.setDefaultTimeout(8000); p.on('pageerror', e => errors.push(String(e)))
  await p.goto(url)
  const add = async n => { await p.click('.plus'); await p.click('text=Nouvelle résolution'); await p.waitForTimeout(450); await p.click(`.idea:has-text("${n}")`); await p.click('text=Ajouter à mes résolutions'); await p.waitForTimeout(450) }
  const today = async () => { await p.click('.tabs a:has-text(\"Aujourd’hui\")'); await p.waitForTimeout(450) }
  const account = async () => { await p.click('.plus'); await p.click('.fab li:nth-child(3) button'); await p.waitForTimeout(450) }
  const sign = async (mode, email) => { await account(); if (mode === 'creation') await p.click('text=Créer un compte'); await p.fill('#email', email); await p.fill('#mdp', 'motdepasse'); await p.click(mode === 'creation' ? 'text=Créer mon compte' : 'text=Me connecter') }
  const synced = () => p.waitForSelector('text=Tout est synchronisé.')
  const close = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(400) }
  const check = n => p.click(`.check[aria-label="${n}"]`)
  const is = (n, v) => p.waitForSelector(`.check[aria-label="${n}"][aria-checked="${v}"]`)
  return { c, p, add, today, account, sign, synced, close, check, is, count: () => p.locator('.action').count() }
}
try {
  const mail = `a${Date.now()}@test.fr`
  const [A, B] = await Promise.all([device(1360, 860), device(390, 844)])
  await A.add('Lire 20 pages'); await A.today(); await A.check('Lire 20 pages')
  await B.add('Lire 20 pages'); await B.add('Boire assez d’eau'); await B.today()
  await A.account(); await A.p.screenshot({ path: `${out}/compte-pc.png` }); await A.close()
  await A.sign('creation', mail); await A.synced(); await A.p.screenshot({ path: `${out}/compte-ok-pc.png` }); await A.close()
  await B.sign('connexion', mail); await B.synced(); await B.p.screenshot({ path: `${out}/compte-ok-mobile.png` }); await B.close()
  await B.is('Lire 20 pages', true); await A.is('Boire assez d’eau', false)
  assert.deepEqual([await A.count(), await B.count()], [2, 2]); console.log('fusion sans doublon : ok')
  await A.check('Boire assez d’eau'); await B.is('Boire assez d’eau', true); console.log('en direct : ok')
  await A.p.click('.moods button >> nth=3'); await A.p.fill('.note textarea', 'Belle journée')
  await B.p.waitForSelector('.moods button:nth-child(4)[aria-pressed="true"]'); await B.p.waitForFunction(() => document.querySelector('.note textarea')?.value === 'Belle journée'); await B.is('Boire assez d’eau', true); console.log('humeur et mot du jour : ok')
  await B.c.setOffline(true); await B.check('Lire 20 pages'); await B.is('Lire 20 pages', false)
  await A.is('Lire 20 pages', true); await B.c.setOffline(false); await A.p.waitForSelector('.check[aria-label="Lire 20 pages"][aria-checked="false"]', { timeout: 20000 }); console.log('retour du réseau : ok')
  // Un geste fait avant que Firebase soit chargé passe par la file.
  await A.p.route('**/cloud-*.js', async r => { await new Promise(f => setTimeout(f, 1500)); r.continue() })
  await A.p.reload(); await A.check('Lire 20 pages')
  assert.ok(await A.p.evaluate(() => localStorage.getItem('resolutions-2027:file')))
  await B.is('Lire 20 pages', true); await A.is('Lire 20 pages', true); console.log('file d’attente : ok')
  await B.account(); await B.synced(); await B.p.click('text=Me déconnecter'); await B.p.waitForSelector('text=Choisir mes résolutions'); console.log('déconnexion : ok')
  await B.sign('creation', 'b' + mail); await B.synced(); await B.close(); assert.equal(await B.count(), 0); console.log('comptes séparés : ok')
  await B.account(); await B.p.click('text=Me déconnecter'); await B.p.waitForLoadState(); await B.p.waitForTimeout(1500)
  await B.sign('connexion', mail); await B.synced(); await B.close(); await B.is('Lire 20 pages', true); console.log('reconnexion : ok')
  // Un appareil relié, relancé sans réseau, garde ses gestes et les envoie au retour.
  const C = await device(820, 1100, 'allow'); await C.sign('connexion', mail); await C.synced(); await C.close(); await C.p.evaluate(() => navigator.serviceWorker.ready)
  await C.c.setOffline(true); await C.p.reload(); await C.is('Lire 20 pages', true); await C.check('Lire 20 pages'); await C.p.waitForTimeout(1500); await C.p.reload(); await C.is('Lire 20 pages', false)
  await C.c.setOffline(false); await A.p.waitForSelector('.check[aria-label="Lire 20 pages"][aria-checked="false"]', { timeout: 25000 }); console.log('relance sans réseau : ok')
  assert.deepEqual(errors, [])
} catch (e) { console.log(String(e.stack).slice(0, 900), errors); process.exitCode = 1 }
await b.close()
