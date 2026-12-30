import { addDays, daysBetween } from './dates.ts'
import type { CheckIn, Period } from './types.ts'

/**
 * Describes what was logged. It never predicts, diagnoses or names a cause.
 * It works backwards from periods that really happened, so irregular cycles are fine.
 */
export interface Pattern { id: string; title: string; detail: string }

const MIN_IN_GROUP = 4
const MIN_OTHERS = 5
const MIN_GAP = 0.25
const RUN = 3

const SIGNALS = [
  { key: 'head', name: 'Foggy days', logged: 'a foggy head' },
  { key: 'energy', name: 'Low-energy days', logged: 'low energy' },
  { key: 'mood', name: 'Low-mood days', logged: 'a low mood' },
] as const

type Group = { hits: number; total: number }
const share = (g: Group) => (g.total ? g.hits / g.total : 0)

function stands(group: Group, others: Group) {
  return group.total >= MIN_IN_GROUP && others.total >= MIN_OTHERS && share(group) - share(others) >= MIN_GAP
}

export function findPatterns(checkins: CheckIn[], periods: Period[], today: string): Pattern[] {
  const found: Pattern[] = []
  const days = [...checkins].filter((c) => c.date <= today).sort((a, b) => a.date.localeCompare(b.date))

  const windows = [
    {
      id: 'before', when: 'in the week before a period', short: 'come before your period',
      match: (d: string) => periods.find((p) => d >= addDays(p.start_date, -7) && d < p.start_date),
    },
    {
      id: 'during', when: 'during a period', short: 'come during your period',
      match: (d: string) => periods.find((p) => d >= p.start_date && d <= (p.end_date ?? today)),
    },
  ]

  for (const s of SIGNALS) {
    const rated = days.filter((c) => c[s.key] !== null)

    for (const w of windows) {
      const group: Group = { hits: 0, total: 0 }
      const others: Group = { hits: 0, total: 0 }
      const seenIn = new Set<number>()
      for (const c of rated) {
        const period = w.match(c.date)
        const g = period ? group : others
        g.total++
        if (c[s.key] === 1) {
          g.hits++
          if (period) seenIn.add(period.id)
        }
      }
      // One rough month is not a pattern, so it has to show up around two periods.
      if (seenIn.size >= 2 && stands(group, others)) {
        found.push({
          id: `${s.key}-${w.id}`,
          title: `${s.name} often ${w.short}`,
          detail: `You logged ${s.logged} on ${group.hits} of ${group.total} days ${w.when}, and on ${others.hits} of ${others.total} other days.`,
        })
      }
    }

    const slept = rated.filter((c) => c.sleep !== null)
    const tally = (list: CheckIn[]): Group => ({ hits: list.filter((c) => c[s.key] === 1).length, total: list.length })
    const bad = tally(slept.filter((c) => c.sleep === 1))
    const fine = tally(slept.filter((c) => c.sleep !== 1))
    if (stands(bad, fine)) {
      found.push({
        id: `${s.key}-sleep`,
        title: `${s.name} often follow bad sleep`,
        detail: `You logged ${s.logged} on ${bad.hits} of ${bad.total} days after sleeping badly, and on ${fine.hits} of ${fine.total} days after better sleep.`,
      })
    }

    let run = 0
    let day = days.some((c) => c.date === today) ? today : addDays(today, -1)
    while (days.find((c) => c.date === day)?.[s.key] === 1) {
      run++
      day = addDays(day, -1)
    }
    if (run >= RUN) {
      found.unshift({
        id: `${s.key}-run`,
        title: `${run} ${s.name.toLowerCase()} in a row`,
        detail: 'That is a lot to carry. Keep today small if you can.',
      })
    }
  }
  return found
}

export interface CycleSummary { day: number | null; onPeriod: Period | null; lengths: number[] }

export function summariseCycle(periods: Period[], today: string): CycleSummary {
  const past = periods.filter((p) => p.start_date <= today).sort((a, b) => a.start_date.localeCompare(b.start_date))
  const last = past.at(-1)
  return {
    day: last ? daysBetween(last.start_date, today) + 1 : null,
    onPeriod: last && (last.end_date === null || last.end_date >= today) ? last : null,
    lengths: past.slice(1).map((p, i) => daysBetween(past[i].start_date, p.start_date)),
  }
}
