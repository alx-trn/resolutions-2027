import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addDays, keyOf, weekOf } from './dates.ts'
import { plantOf, rateOf, totalsOf, withMark, type Data, type Frequency, type Mark, type Resolution } from './logic.ts'
import { applyOps, joinOps } from './merge.ts'

const TODAY = new Date(2027, 3, 14) // mercredi
const res = (freq: Frequency, since = '2027-04-05'): Resolution => ({ id: 'a', name: 'a', why: '', mini: '', icon: '', domain: '', freq, since, order: 0 })
const put = (d: Data, date: Date, m?: Mark): Data => ({ ...d, days: { ...d.days, [keyOf(date)]: withMark(d, date, 'a', m) } })
const daily = res({ kind: 'jours', days: [0, 1, 2, 3, 4, 5, 6] })
const base = (r: Resolution): Data => ({ resolutions: { a: r }, days: {} })

test('la plante grandit, puis a soif après 8 jours', () => {
  let d = base(daily)
  assert.deepEqual([plantOf(d, daily, TODAY).stage, plantOf(d, daily, TODAY).thirsty], [0, false])
  for (let i = 0; i < 5; i++) d = put(d, addDays(TODAY, -i), 'fait')
  const p = plantOf(d, daily, TODAY)
  assert.deepEqual([p.times, p.name, p.next?.left], [5, 'Jeune plant', 10])
  assert.equal(plantOf(d, daily, addDays(TODAY, 8)).thirsty, false)
  assert.equal(plantOf(d, daily, addDays(TODAY, 9)).thirsty, true)
})
test('réussite par jours : jokers et jour en cours ne pénalisent pas', () => {
  let d = base(daily) // 9 jours avant aujourd'hui
  for (let i = 1; i <= 6; i++) d = put(d, addDays(TODAY, -i), 'fait')
  d = put(d, addDays(TODAY, -7), 'joker')
  assert.deepEqual(rateOf(d, daily, TODAY), { done: 6, due: 8, ratio: .75 })
  assert.deepEqual(totalsOf(d), { done: 6, active: 6, full: 6, jokers: 1 })
})
test('réussite par semaines', () => {
  const r = res({ kind: 'semaine', times: 2 }), last = weekOf(addDays(TODAY, -7))
  let d = put(base(r), last[0], 'fait')
  assert.equal(rateOf(d, r, TODAY).ratio, .5)
  for (const i of [1, 2]) d = put(d, last[i], 'fait')
  assert.equal(rateOf(d, r, TODAY).ratio, 1)
})
test('cocher garde le carnet, et le carnet garde les coches', () => {
  let d = applyOps(base(daily), [{ type: 'carnet', key: keyOf(TODAY), mood: 4, note: 'Belle journée' }])
  d = put(d, TODAY, 'fait')
  assert.deepEqual(d.days[keyOf(TODAY)], { marks: { a: 'fait' }, plein: true, mood: 4, note: 'Belle journée' })
  d = applyOps(d, [{ type: 'carnet', key: keyOf(TODAY), mood: null, note: '' }])
  assert.deepEqual(d.days[keyOf(TODAY)], { marks: { a: 'fait' }, plein: true })
})
test('le premier branchement reprend l’humeur sans écraser celle du compte', () => {
  const day = (mood: 1 | 5, note?: string): Data => ({ resolutions: {}, days: { x: { marks: {}, plein: false, mood, ...(note && { note }) } } })
  const out = applyOps(day(5), joinOps(day(1, 'ici'), day(5)))
  assert.deepEqual(out.days.x, { marks: {}, plein: false, mood: 5, note: 'ici' })
})
