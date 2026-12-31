import { useSyncExternalStore } from 'react'
import { keyOf } from './dates.ts'
import { withMark, type Data, type Mark, type Resolution } from './logic.ts'

// Toute modification passe par ici, élément par élément : c'est le point de branchement de la synchronisation.
const KEY = 'resolutions-2027:donnees'
const EMPTY: Data = { resolutions: {}, days: {} }

function read(raw: string | null): Data {
  try { return { ...EMPTY, ...JSON.parse(raw ?? '{}') } } catch { return EMPTY }
}
let data = (() => { try { return read(localStorage.getItem(KEY)) } catch { return EMPTY } })()
const listeners = new Set<() => void>()
const set = (next: Data) => {
  data = next
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* stockage indisponible */ }
  listeners.forEach(f => f())
}
addEventListener('storage', e => { if (e.key === KEY) { data = read(e.newValue); listeners.forEach(f => f()) } })

const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f) } }
export const useData = () => useSyncExternalStore(subscribe, () => data)

export const saveResolution = (r: Resolution) => set({ ...data, resolutions: { ...data.resolutions, [r.id]: r } })
export const removeResolution = (id: string) => {
  const { [id]: _, ...resolutions } = data.resolutions
  set({ ...data, resolutions })
}
export const setMark = (date: Date, id: string, value: Mark | undefined) => {
  const log = withMark(data, date, id, value)
  set({ ...data, days: { ...data.days, [keyOf(date)]: log } })
  return log
}
