import { addDays, keyOf, weekday, weekOf } from './dates.ts'

export type Frequency = { kind: 'jours'; days: number[] } | { kind: 'semaine'; times: number }
export type Mark = 'fait' | 'joker'
export interface Resolution { id: string; name: string; why: string; mini: string; icon: string; domain: string; freq: Frequency; since: string; order: number }
/** `plein` est figé au moment du geste : supprimer une résolution ne retire pas de points gagnés. */
export interface DayLog { marks: Record<string, Mark>; plein: boolean }
export interface Data { resolutions: Record<string, Resolution>; days: Record<string, DayLog> }

export const JOKERS_PER_MONTH = 2
export const mark = (d: Data, date: Date, id: string): Mark | undefined => d.days[keyOf(date)]?.marks[id]
export const listed = (d: Data) => Object.values(d.resolutions).sort((a, b) => a.order - b.order || a.since.localeCompare(b.since))

export const doneInWeek = (d: Data, r: Resolution, date: Date) => weekOf(date).filter(x => mark(d, x, r.id) === 'fait').length
const weekTarget = (d: Data, r: Resolution, date: Date) =>
  r.freq.kind === 'semaine' ? Math.max(0, r.freq.times - weekOf(date).filter(x => mark(d, x, r.id) === 'joker').length) : 0

/** Actions prévues ce jour-là, et actions libres de la semaine. */
export function planOf(d: Data, date: Date) {
  const key = keyOf(date), planned: Resolution[] = [], free: Resolution[] = []
  for (const r of listed(d)) {
    if (r.since > key) continue
    if (r.freq.kind === 'jours') { if (r.freq.days.includes(weekday(date))) planned.push(r) }
    else if (mark(d, date, r.id) || doneInWeek(d, r, date) < weekTarget(d, r, date)) free.push(r)
  }
  return { planned, free }
}

export function progressOf(d: Data, date: Date) {
  const { planned, free } = planOf(d, date)
  // Une action libre ne compte que si elle est faite : elle ne pénalise jamais la journée.
  const counted = [...planned.filter(r => mark(d, date, r.id) !== 'joker'), ...free.filter(r => mark(d, date, r.id) === 'fait')]
  const done = counted.filter(r => mark(d, date, r.id) === 'fait').length
  return { done, total: counted.length, ratio: counted.length ? done / counted.length : 0, full: done > 0 && done === counted.length }
}

export function withMark(d: Data, date: Date, id: string, value: Mark | undefined): DayLog {
  const key = keyOf(date), marks = { ...d.days[key]?.marks }
  if (value) marks[id] = value; else delete marks[id]
  const next = { ...d, days: { ...d.days, [key]: { marks, plein: false } } }
  return { marks, plein: progressOf(next, date).full }
}

export function jokersLeft(d: Data, r: Resolution, date: Date) {
  const month = keyOf(date).slice(0, 7)
  const used = Object.entries(d.days).filter(([k, l]) => k.startsWith(month) && l.marks[r.id] === 'joker').length
  return Math.max(0, JOKERS_PER_MONTH - used)
}

/** Série en jours prévus ou en semaines. Un joker ne la casse pas, le jour en cours non plus. */
export function streakOf(d: Data, r: Resolution, today: Date): number {
  let n = 0
  if (r.freq.kind === 'jours') {
    for (let x = today, i = 0; keyOf(x) >= r.since; x = addDays(x, -1), i++) {
      if (!r.freq.days.includes(weekday(x))) { if (mark(d, x, r.id) === 'fait') n++; continue }
      const m = mark(d, x, r.id)
      if (m === 'fait') n++
      else if (!m && i > 0) break
    }
    return n
  }
  for (let x = today, i = 0; keyOf(weekOf(x)[6]) >= r.since; x = addDays(x, -7), i++) {
    const done = doneInWeek(d, r, x), target = weekTarget(d, r, x)
    if (done > 0 && done >= target) n++
    else if (target > 0 && i > 0) break
  }
  return n
}

export const DROPS = { action: 10, day: 10 }
export const dropsOf = (d: Data) => Object.values(d.days).reduce((s, l) => s + Object.values(l.marks).filter(m => m === 'fait').length * DROPS.action + (l.plein ? DROPS.day : 0), 0)

const NAMES: [number, string][] = [[24, 'Forêt'], [20, 'Grand arbre'], [16, 'Jeune arbre'], [12, 'Arbuste'], [8, 'Fleur'], [5, 'Bourgeon'], [3, 'Pousse'], [2, 'Germe'], [1, 'Graine']]
const threshold = (level: number) => 25 * level * (level - 1)
export function levelOf(drops: number) {
  let level = 1
  while (drops >= threshold(level + 1)) level++
  const from = threshold(level), to = threshold(level + 1)
  return { level, name: NAMES.find(([l]) => level >= l)![1], ratio: (drops - from) / (to - from), left: to - drops }
}
