import { useSyncExternalStore } from 'react'

// Installation, mode hors-ligne et mises à jour. L'aperçu en un seul fichier n'est pas concerné.
export const CAN_INSTALL = import.meta.env.PROD && import.meta.env.MODE !== 'apercu' && 'serviceWorker' in navigator

interface Prompt extends Event { prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }> }
interface State { prompt: Prompt | null; installed: boolean; ready: boolean; update: ServiceWorker | null }
const standalone = matchMedia('(display-mode: standalone)')
const inApp = () => standalone.matches || (navigator as { standalone?: boolean }).standalone === true

let state: State = { prompt: null, installed: inApp(), ready: false, update: null }
const listeners = new Set<() => void>()
const set = (s: Partial<State>) => { state = { ...state, ...s }; listeners.forEach(f => f()) }
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f) } }
export const useInstall = () => useSyncExternalStore(subscribe, () => state)

export async function install() {
  const p = state.prompt
  if (!p) return
  set({ prompt: null }) // le navigateur ne permet de le montrer qu'une fois
  await p.prompt()
}

let asked = false
export function applyUpdate() { asked = true; state.update?.postMessage('remplacer') }

// Un iPad se présente comme un Mac, mais avec un écran tactile.
export const IS_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
/** Comment installer quand le navigateur ne propose pas de bouton. */
export function installSteps() {
  const ua = navigator.userAgent
  if (IS_IOS) return ['Ouvre ce site dans Safari.', 'Touche le bouton Partager.', 'Choisis « Sur l’écran d’accueil ».']
  if (/Android/.test(ua)) return ['Ouvre le menu du navigateur.', 'Choisis « Installer l’application » ou « Ajouter à l’écran d’accueil ».']
  if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Firefox/.test(ua)) return ['Ouvre le menu Fichier de Safari.', 'Choisis « Ajouter au Dock ».']
  if (/Firefox/.test(ua)) return ['Ouvre ce site dans Chrome ou Edge.', 'Clique sur l’icône d’installation, à droite de la barre d’adresse.']
  return ['Clique sur l’icône d’installation, à droite de la barre d’adresse.', 'Sinon, cherche « Installer » dans le menu du navigateur.']
}

if (CAN_INSTALL) {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); set({ prompt: e as Prompt }) })
  addEventListener('appinstalled', () => set({ installed: true, prompt: null }))
  standalone.addEventListener('change', () => set({ installed: inApp() }))
  const sw = navigator.serviceWorker
  sw.addEventListener('controllerchange', () => { if (asked) location.reload() })
  sw.ready.then(() => set({ ready: true }))
  sw.register('./sw.js').then(reg => {
    // Une version en attente ne concerne que les pages déjà servies par une version plus ancienne.
    const found = () => { if (reg.waiting && sw.controller) set({ update: reg.waiting }) }
    found()
    reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', found) })
    let last = Date.now()
    document.addEventListener('visibilitychange', () => {
      if (document.hidden || Date.now() - last < 30 * 60_000) return
      last = Date.now(); reg.update().catch(() => {})
    })
  }).catch(() => {})
  // Demande au navigateur de ne pas effacer les données quand la place manque.
  if (inApp()) navigator.storage?.persist?.().catch(() => {})
}
