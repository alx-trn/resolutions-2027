import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addDays, keyOf, weekOf } from './dates.ts'
import { dropsOf, jokersLeft, levelOf, planOf, progressOf, streakOf, withMark, reordered, sorted, type Data, type Sort, type Frequency, type Mark, type Resolution } from './logic.ts'

const TODAY = new Date(2027, 2, 31) // mercredi, juste après le passage à l'heure d'été
const res = (freq: Frequency, id = 'a', since = '2027-01-01'): Resolution => ({ id, name: id, why: '', mini: '', icon: '', domain: '', freq, since, order: 0 })
const make = (rs: Resolution[]): Data => ({ resolutions: Object.fromEntries(rs.map(r => [r.id, r])), days: {} })
const put = (d: Data, date: Date, id: string, m?: Mark): Data => ({ ...d, days: { ...d.days, [keyOf(date)]: withMark(d, date, id, m) } })
const daily = res({ kind: 'jours', days: [0, 1, 2, 3, 4, 5, 6] })

test('la série ignore le jour en cours et résiste au joker', () => {
  let d = make([daily])
  for (const n of [1, 2, 4]) d = put(d, addDays(TODAY, -n), 'a', 'fait')
  assert.equal(streakOf(d, daily, TODAY), 2)
  d = put(d, addDays(TODAY, -3), 'a', 'joker')
  assert.equal(streakOf(d, daily, TODAY), 3)
  assert.equal(streakOf(put(d, TODAY, 'a', 'fait'), daily, TODAY), 4)
  assert.equal(jokersLeft(d, daily, TODAY), 1)
  assert.equal(jokersLeft(d, daily, addDays(TODAY, 1)), 2)
})
test('les jours non prévus ne cassent pas la série', () => {
  const r = res({ kind: 'jours', days: [0, 2] }) // lundi, mercredi
  const d = put(put(make([r]), TODAY, 'a', 'fait'), addDays(TODAY, -2), 'a', 'fait')
  assert.equal(streakOf(d, r, TODAY), 2)
  assert.equal(planOf(d, addDays(TODAY, 1)).planned.length, 0)
})
test('fréquence par semaine : libre, puis retirée une fois l’objectif atteint', () => {
  const r = res({ kind: 'semaine', times: 2 }), [mon, tue] = weekOf(TODAY)
  let d = put(make([r]), mon, 'a', 'fait')
  assert.equal(planOf(d, TODAY).free.length, 1)
  assert.equal(streakOf(d, r, TODAY), 0)
  d = put(d, tue, 'a', 'fait')
  assert.equal(planOf(d, TODAY).free.length, 0)
  assert.equal(planOf(d, tue).free.length, 1)
  assert.equal(streakOf(d, r, TODAY), 1)
  assert.equal(streakOf(d, r, addDays(TODAY, 7)), 1)
  assert.equal(streakOf(d, r, addDays(TODAY, 14)), 0)
})
test('journée complète et points', () => {
  const b = res(daily.freq, 'b')
  let d = put(make([daily, b]), TODAY, 'a', 'fait')
  assert.deepEqual([progressOf(d, TODAY).ratio, dropsOf(d)], [.5, 10])
  d = put(d, TODAY, 'b', 'fait')
  assert.deepEqual([progressOf(d, TODAY).full, dropsOf(d)], [true, 30])
  assert.equal(dropsOf({ ...d, resolutions: {} }), 30)
  assert.equal(dropsOf(put(d, TODAY, 'b')), 10)
})
test('un joker seul ne remplit pas la journée', () => {
  assert.equal(progressOf(put(make([daily]), TODAY, 'a', 'joker'), TODAY).full, false)
})
test('une résolution n’apparaît pas avant sa création', () => {
  assert.equal(planOf(make([res(daily.freq, 'a', '2027-03-31')]), addDays(TODAY, -1)).planned.length, 0)
})
test('niveaux', () => {
  assert.deepEqual([levelOf(0).level, levelOf(49).level, levelOf(50).level, levelOf(150).name], [1, 1, 2, 'Pousse'])
  assert.equal(levelOf(60).left, 90)
})

test('tri par série ou par domaine, et déplacement', () => {
  const mk = (id: string, domain: string, order: number): Resolution => ({ id, name: id, why: '', mini: '', icon: '', domain, freq: { kind: 'jours', days: [0, 1, 2, 3, 4, 5, 6] }, since: '2027-03-01', order })
  const today = new Date(2027, 2, 10), d: Data = { resolutions: { a: mk('a', 'z', 1), b: mk('b', 'm', 2), c: mk('c', 'z', 3) }, days: { '2027-03-10': { marks: { c: 'fait' }, plein: false } } }
  const ids = (by: Sort) => sorted(d, by, today).map(r => r.id).join('')
  assert.deepEqual([ids('ordre'), ids('serie'), ids('domaine')], ['abc', 'cab', 'bac'])
  assert.deepEqual(reordered(d, ['a', 'c', 'b']).map(r => [r.id, r.order]), [['c', 2], ['b', 3]])
  assert.deepEqual(reordered(d, ['a', 'b', 'c']), [])
})
