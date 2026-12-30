import type { CheckIn } from './types.ts'

/**
 * One question, six faces. Each hard feeling marks one part of the check-in as 1 (the hard end).
 * The parts nobody tapped become 2, "nothing to report", so patterns can still compare days.
 */
export const feelings = [
  { id: 'good', label: 'All good' },
  { id: 'tired', label: 'Tired' },
  { id: 'foggy', label: 'Foggy' },
  { id: 'low', label: 'Low' },
  { id: 'crampy', label: 'Crampy' },
  { id: 'sleepless', label: 'No sleep' },
] as const

export type Feeling = (typeof feelings)[number]['id']
const CRAMPS = 'Cramps'

export function readFeelings(c: CheckIn | undefined): Feeling[] {
  if (!c) return []
  const hard: Feeling[] = []
  if (c.energy === 1) hard.push('tired')
  if (c.head === 1) hard.push('foggy')
  if (c.mood === 1) hard.push('low')
  if (c.body.includes(CRAMPS)) hard.push('crampy')
  if (c.sleep === 1) hard.push('sleepless')
  if (hard.length) return hard
  return c.head === 3 && c.energy === 3 && c.mood === 3 ? ['good'] : []
}

/** "All good" and the hard feelings cancel each other out. */
export function toggle(picked: Feeling[], tapped: Feeling): Feeling[] {
  if (picked.includes(tapped)) return picked.filter((f) => f !== tapped)
  return tapped === 'good' ? ['good'] : [...picked.filter((f) => f !== 'good'), tapped]
}

export function writeFeelings(date: string, picked: Feeling[]): CheckIn {
  if (!picked.length) return { date, head: null, energy: null, mood: null, sleep: null, body: [] }
  const rest = picked.includes('good') ? 3 : 2
  const level = (f: Feeling) => (picked.includes(f) ? 1 : rest)
  return {
    date, head: level('foggy'), energy: level('tired'), mood: level('low'), sleep: level('sleepless'),
    body: picked.includes('crampy') ? [CRAMPS] : [],
  }
}
