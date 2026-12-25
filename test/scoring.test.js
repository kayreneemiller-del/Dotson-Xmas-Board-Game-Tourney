import { test } from 'node:test'
import assert from 'node:assert/strict'
import { points, problem, result, tournament } from '../src/lib/scoring.js'

const P = [['k', 'a'], ['m', 'a'], ['i', 'b'], ['d', 'b']].map(([id, team]) => ({ id, name: id, team }))
const base = { at: 1, game: 'Azul', mode: 'score', players: ['k', 'm', 'i', 'd'], scores: {}, winners: [], sides: { k: 'a', m: 'a', i: 'b', d: 'b' } }
const R = (o) => ({ ...base, ...o })

test('score mode: first, second and the rest', () => {
  assert.deepEqual(points(R({ scores: { k: 50, m: 40, i: 60, d: 10 } })), { k: 2, m: 1, i: 4, d: 1 })
})
test('lowest wins, zero and negative scores count', () => {
  const r = R({ low: true, scores: { k: 0, m: 5, i: -3, d: 9 } })
  assert.equal(problem(r), null)
  assert.deepEqual(result(r).winners, ['i'])
  assert.deepEqual(result(r).second, ['k'])
})
test('ties for first give no second place; two-player games give no runner-up point', () => {
  assert.deepEqual(points(R({ scores: { k: 9, m: 9, i: 3, d: 1 } })), { k: 3, m: 3, i: 1, d: 1 })
  assert.deepEqual(points(R({ players: ['k', 'd'], scores: { k: 9, d: 3 } })), { k: 4, d: 1 })
})
test('teams, co-op and double points', () => {
  assert.deepEqual(points(R({ mode: 'teams', winSide: 'b' })), { k: 1, m: 1, i: 4, d: 4 })
  assert.deepEqual(points(R({ mode: 'teams', winSide: 'b', double: true })), { k: 2, m: 2, i: 8, d: 8 })
  assert.deepEqual(points(R({ mode: 'coop', coopWon: true })), { k: 3, m: 3, i: 3, d: 3 })
  assert.deepEqual(points(R({ mode: 'coop', coopWon: false })), { k: 1, m: 1, i: 1, d: 1 })
})
test('incomplete rounds cannot be saved', () => {
  assert.ok(problem(R({ scores: { k: 1 } })))
  assert.ok(problem(R({ mode: 'winner' })))
  assert.ok(problem(R({ mode: 'teams', winSide: 'a', sides: { k: 'a', m: 'a', i: 'a', d: 'a' } })))
})
test('tournament totals, head to head, streaks and tied awards', () => {
  const win = (id, at) => R({ id: `${at}`, at, mode: 'winner', winners: [id] })
  const t = tournament([win('d', 3), win('d', 1), win('d', 2), win('k', 4)], P)
  const s = Object.fromEntries(t.stats.map((x) => [x.id, x]))
  assert.equal(s.d.points, 13)
  assert.equal(s.d.bestStreak, 3)
  assert.equal(s.d.streak, 0)
  assert.equal(s.k.winPct, 25)
  assert.equal(t.h2h('d', 'k'), 3)
  assert.equal(t.h2h('k', 'd'), 1)
  assert.deepEqual(t.holders.champion, ['d'])
  assert.deepEqual(t.holders.runnerup, ['k'])
  assert.equal(t.tied.last, true)
  assert.deepEqual(t.teams.map((x) => x.points), [11, 17])
})
test('nobody holds an award before the first game', () => {
  const t = tournament([], P)
  assert.ok(Object.values(t.holders).every((h) => h.length === 0))
  assert.ok(Object.values(t.tied).every((x) => !x))
})
