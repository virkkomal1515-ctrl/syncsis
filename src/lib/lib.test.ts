import { expect, test } from 'vitest'
import { addDays } from './dates.ts'
import { demoBackend, sampleData } from './demoBackend.ts'
import { findPatterns, summariseCycle } from './patterns.ts'
import { dueToday, ringing } from './reminders.ts'
import type { CheckIn, Period, Reminder } from './types.ts'

const day = (date: string, v: Partial<CheckIn> = {}): CheckIn => ({ date, head: 3, energy: 3, mood: 3, sleep: 3, body: [], ...v })
const range = (from: string, n: number, v: Partial<CheckIn> = {}) => Array.from({ length: n }, (_, i) => day(addDays(from, i), v))
const period = (id: number, start_date: string, end_date: string | null): Period => ({ id, start_date, end_date })

const periods = [period(1, '2026-02-10', '2026-02-14'), period(2, '2026-03-28', '2026-04-01')]
const foggyBefore = [
  ...range('2026-02-06', 4, { head: 1 }), ...range('2026-02-15', 10),
  ...range('2026-03-24', 4, { head: 1 }),
]

test('spots fog in the week before periods, even when the cycle is long', () => {
  const p = findPatterns(foggyBefore, periods, '2026-04-20')
  expect(p.map((x) => x.id)).toEqual(['head-before'])
  expect(p[0].detail).toContain('8 of 8 days in the week before a period, and on 0 of 10 other days')
})

test('says nothing when fog only came before one period', () => {
  expect(findPatterns(foggyBefore.slice(0, 14), periods, '2026-04-20')).toEqual([])
})

test('says nothing when every day is the same, or there is no data', () => {
  expect(findPatterns(foggyBefore.map((c) => ({ ...c, head: 1 as const })), periods, '2026-04-20')).toEqual([])
  expect(findPatterns([], [], '2026-04-20')).toEqual([])
})

test('counts a run up to today, or yesterday if today is not logged', () => {
  const run = range('2026-04-01', 3, { head: 1 })
  expect(findPatterns(run, [], '2026-04-03')[0].title).toBe('3 foggy days in a row')
  expect(findPatterns(run, [], '2026-04-04')[0].id).toBe('head-run')
  expect(findPatterns(run, [], '2026-04-05')).toEqual([])
})

test('cycle summary gives the day and past lengths', () => {
  expect(summariseCycle(periods, '2026-03-30')).toEqual({ day: 3, onPeriod: periods[1], lengths: [46] })
  expect(summariseCycle([], '2026-03-30')).toEqual({ day: null, onPeriod: null, lengths: [] })
})

test('reminders ring on time, roll over if missed and stop once done', () => {
  const r = (id: number, v: Partial<Reminder>): Reminder => ({ id, title: '', date: '2026-04-10', time: '09:00', repeat: 'once', done: [], ...v })
  const list = [
    r(1, {}), r(2, { time: '18:00' }), r(3, { date: '2026-04-08' }), r(4, { date: '2026-04-08', done: ['2026-04-08'] }),
    r(5, { repeat: 'daily', date: '2026-04-01', done: ['2026-04-09'] }), r(6, { repeat: 'daily', date: '2026-04-01', done: ['2026-04-10'] }),
    r(7, { date: '2026-04-11' }),
  ]
  expect(dueToday(list, '2026-04-10').map((x) => x.id)).toEqual([3, 1, 5, 6, 2])
  expect(ringing(list, '2026-04-10', '09:00').map((x) => x.id)).toEqual([3, 1, 5])
})

test('demo data keeps its changes and shows patterns', async () => {
  const store = new Map<string, string>()
  const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) }
  await demoBackend(storage).save('notes', { title: 'Keys', body: 'Blue bowl' })
  await demoBackend(storage).setDone(4, '2026-01-01', true)
  await expect(demoBackend(storage).save('periods', { start_date: '2020-01-01', end_date: null })).rejects.toThrow('overlap')
  const data = await demoBackend(storage).load()
  expect(data.notes.at(-1)?.title).toBe('Keys')
  expect(data.reminders.find((r) => r.id === 4)?.done).toEqual(['2026-01-01'])
  const ids = findPatterns(sampleData('2026-06-01').checkins, sampleData('2026-06-01').periods, '2026-06-01').map((p) => p.id)
  expect(ids).toContain('head-before')
})
