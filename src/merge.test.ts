import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Data, Resolution } from './logic.ts'
import { applyOps, joinOps } from './merge.ts'

const res = (id: string, name: string, since = '2027-01-05'): Resolution => ({ id, name, why: '', mini: '', icon: '', domain: '', freq: { kind: 'semaine', times: 1 }, since, order: 0 })
const EMPTY: Data = { resolutions: {}, days: {} }

test('un compte vide reçoit tout l’appareil', () => {
  const local: Data = { resolutions: { a: res('a', 'Lire') }, days: { '2027-01-05': { marks: { a: 'fait' }, plein: true } } }
  assert.deepEqual(applyOps(EMPTY, joinOps(local, EMPTY)), local)
})
test('même nom sur deux appareils : une seule résolution, les jours sont réunis', () => {
  const local: Data = { resolutions: { a: res('a', 'lire', '2027-01-02') }, days: { '2027-01-05': { marks: { a: 'joker' }, plein: false }, '2027-01-06': { marks: { a: 'fait' }, plein: true } } }
  const remote: Data = { resolutions: { b: res('b', 'Lire') }, days: { '2027-01-05': { marks: { b: 'fait' }, plein: true } } }
  const out = applyOps(remote, joinOps(local, remote))
  assert.deepEqual(Object.keys(out.resolutions), ['b'])
  assert.equal(out.resolutions.b.since, '2027-01-02')
  assert.equal(out.days['2027-01-05'].marks.b, 'fait')
  assert.deepEqual(out.days['2027-01-06'], { marks: { b: 'fait' }, plein: true })
})
test('brancher deux fois n’ajoute rien', () => {
  const local: Data = { resolutions: { a: res('a', 'Lire') }, days: { '2027-01-05': { marks: { a: 'fait' }, plein: true } } }
  assert.deepEqual(joinOps(local, local), [])
})
