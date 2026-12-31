import { addDays, keyOf, weekday, weekOf } from './dates.ts'

export type Frequency = { kind: 'jours'; days: number[] } | { kind: 'semaine'; times: number }
export type Mark = 'fait' | 'joker'
export interface Resolution { id: string; name: string; why: string; mini: string; icon: string; domain: string; freq: Frequency; since: string; order: number }
/** `plein` est figé au moment du geste : supprimer une résolution ne retire pas de points gagnés. */
export type Mood = 1 | 2 | 3 | 4 | 5
export interface DayLog { marks: Record<string, Mark>; plein: boolean; mood?: Mood; note?: string }
export interface Data { resolutions: Record<string, Resolution>; days: Record<string, DayLog> }

export const JOKERS_PER_MONTH = 2
export const mark = (d: Data, date: Date, id: string): Mark | undefined => d.days[keyOf(date)]?.marks[id]
export type Sort = 'ordre' | 'serie' | 'domaine'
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
  const log = { ...d.days[key], marks }, next = { ...d, days: { ...d.days, [key]: { ...log, plein: false } } }
  return { ...log, plein: progressOf(next, date).full }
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

/** Tri de la liste. Mon ordre départage les égalités. */
export function sorted(d: Data, by: Sort, today: Date) {
  const rs = listed(d)
  if (by === 'serie') { const n = new Map(rs.map(r => [r.id, streakOf(d, r, today)])); return rs.sort((a, b) => n.get(b.id)! - n.get(a.id)!) }
  return by === 'domaine' ? rs.sort((a, b) => a.domain.localeCompare(b.domain)) : rs
}
/** Les résolutions à réenregistrer pour obtenir cet ordre. */
export const reordered = (d: Data, ids: string[]) => ids.flatMap((id, i) => { const r = d.resolutions[id]; return r && r.order !== i + 1 ? [{ ...r, order: i + 1 }] : [] })

/* Jardin */
export const STAGES: [number, string][] = [[0, 'Graine'], [1, 'Pousse'], [5, 'Jeune plant'], [15, 'En bouton'], [40, 'En fleur'], [90, 'Épanouie']]
export function plantOf(d: Data, r: Resolution, today: Date) {
  const dates = Object.keys(d.days).filter(k => d.days[k].marks[r.id] === 'fait').sort()
  const times = dates.length, stage = STAGES.findLastIndex(([n]) => times >= n), next = STAGES[stage + 1]
  const last = dates.at(-1)
  // Une plante a soif après 8 jours sans geste. Elle ne meurt jamais et ne régresse pas.
  return { times, stage, name: STAGES[stage][1], next: next && { name: next[1], left: next[0] - times }, thirsty: !!last && last < keyOf(addDays(today, -8)) }
}

/* Bilan */
export function totalsOf(d: Data) {
  const logs = Object.values(d.days), count = (m: Mark) => logs.reduce((s, l) => s + Object.values(l.marks).filter(x => x === m).length, 0)
  return { done: count('fait'), active: logs.filter(l => Object.values(l.marks).includes('fait')).length, full: logs.filter(l => l.plein).length, jokers: count('joker') }
}
/** Réussite depuis la création : la période en cours ne compte que ce qui est déjà fait. */
export function rateOf(d: Data, r: Resolution, today: Date) {
  let done = 0, due = 0
  if (r.freq.kind === 'jours') {
    for (let x = today; keyOf(x) >= r.since; x = addDays(x, -1)) {
      const m = mark(d, x, r.id)
      if (m === 'fait') { done++; due++ } else if (!m && r.freq.days.includes(weekday(x)) && keyOf(x) !== keyOf(today)) due++
    }
  } else {
    for (let x = today, i = 0; keyOf(weekOf(x)[6]) >= r.since; x = addDays(x, -7), i++) {
      const n = Math.min(doneInWeek(d, r, x), r.freq.times)
      // La semaine de création, commencée en route, compte comme la semaine en cours.
      const partial = i === 0 || keyOf(weekOf(x)[0]) < r.since
      done += n; due += partial ? n : Math.max(n, weekTarget(d, r, x))
    }
  }
  return { done, due, ratio: due ? done / due : 0 }
}
