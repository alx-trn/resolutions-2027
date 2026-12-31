import { useSyncExternalStore } from 'react'
import { keyOf } from './dates.ts'
import { listed, reordered, withMark, type Data, type Mark, type Mood, type Resolution } from './logic.ts'
import { applyOps, joinOps, type Op } from './merge.ts'

// Les données vivent d'abord sur l'appareil. Une fois l'appareil relié à un compte, chaque geste
// part aussi vers le nuage, ou attend dans la file si la connexion n'est pas encore prête.
const KEY = 'resolutions-2027:donnees', LINK = 'resolutions-2027:compte', QUEUE = 'resolutions-2027:file'
const EMPTY: Data = { resolutions: {}, days: {} }

const get = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const put = (k: string, v: string | null) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch { /* stockage indisponible */ } }
const read = (raw: string | null): Data => { try { return { ...EMPTY, ...JSON.parse(raw ?? '{}') } } catch { return EMPTY } }

let data = read(get(KEY))
let send: ((ops: Op[]) => void) | null = null
const listeners = new Set<() => void>()
const show = (next: Data) => { data = next; listeners.forEach(f => f()) }
const set = (next: Data) => { put(KEY, JSON.stringify(next)); show(next) }
addEventListener('storage', e => { if (e.key === KEY) show(read(e.newValue)) })

const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f) } }
export const useData = () => useSyncExternalStore(subscribe, () => data)

function commit(...ops: Op[]) {
  if (!ops.length) return
  set(applyOps(data, ops))
  if (!get(LINK)) return
  if (send) send(ops)
  else put(QUEUE, JSON.stringify([...queued(), ...ops]))
}
const queued = (): Op[] => { try { return JSON.parse(get(QUEUE) ?? '[]') } catch { return [] } }

export const saveResolution = (value: Resolution) => commit({ type: 'resolution', value })
/** Range les résolutions et rend l'ordre d'avant. */
export function saveOrder(ids: string[]) {
  const before = listed(data).map(r => r.id)
  commit(...reordered(data, ids).map(value => ({ type: 'resolution' as const, value })))
  return before
}
export const removeResolution = (id: string) => commit({ type: 'suppression', id })
export const setMark = (date: Date, id: string, value: Mark | undefined) => {
  const log = withMark(data, date, id, value)
  commit({ type: 'jour', key: keyOf(date), id, mark: value ?? null, plein: log.plein })
  return log
}
export const setDiary = (key: string, mood: Mood | undefined, note: string) => commit({ type: 'carnet', key, mood: mood ?? null, note: note.trim() })

/* Côté synchronisation */
export const linkedTo = () => get(LINK)
/** Relie l'appareil au compte. `remote` n'est utile qu'au premier branchement. */
export function attach(uid: string, sender: (ops: Op[]) => void, remote?: Data) {
  if (remote) {
    // Les données d'un autre compte ne sont jamais versées dans celui-ci.
    const ops = get(LINK) ? [] : joinOps(data, remote)
    set(applyOps(remote, ops)); put(QUEUE, null); put(LINK, uid)
    if (ops.length) sender(ops)
  } else {
    const waiting = queued()
    if (waiting.length) sender(waiting)
    put(QUEUE, null)
  }
  send = sender
}
export const detach = () => { send = null }
export const receive = (next: Data) => set(next)
export const forget = () => { send = null; put(LINK, null); put(QUEUE, null); set(EMPTY) }
