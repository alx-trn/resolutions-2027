import { useSyncExternalStore } from 'react'
import { linkedTo } from './store'

export interface SyncState { email: string | null; status: 'deconnecte' | 'attente' | 'a-jour' | 'erreur'; error: string }

/** L'aperçu en un seul fichier n'a pas accès au réseau. */
export const CAN_SYNC = import.meta.env.MODE !== 'apercu'

let state: SyncState = { email: null, status: linkedTo() ? 'attente' : 'deconnecte', error: '' }
const listeners = new Set<() => void>()
const report = (s: Partial<SyncState>) => { state = { ...state, ...s }; listeners.forEach(f => f()) }
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f) } }
export const useSync = () => useSyncExternalStore(subscribe, () => state)

type Cloud = typeof import('./cloud')
let loading: Promise<Cloud> | null = null
export function loadCloud(): Promise<Cloud> {
  if (!CAN_SYNC) return Promise.reject(new Error('indisponible'))
  loading ??= import('./cloud').then(c => { c.start(report); return c }, e => { loading = null; throw e })
  return loading
}

// Un appareil déjà relié reprend la synchronisation au démarrage, ou au retour du réseau.
if (CAN_SYNC && linkedTo()) {
  const go = () => { loadCloud().catch(() => {}) }
  go(); addEventListener('online', go)
}
