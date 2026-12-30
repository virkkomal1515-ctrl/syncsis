import type { Reminder } from './types.ts'

/** The day a reminder is about right now: today for daily ones, its own day otherwise. */
export const dayFor = (r: Reminder, today: string) => (r.repeat === 'daily' ? today : r.date)
export const isDone = (r: Reminder, today: string) => r.done.includes(dayFor(r, today))

/** Everything that belongs on today's list, including unfinished things from earlier days. */
export function dueToday(list: Reminder[], today: string): Reminder[] {
  return list
    .filter((r) => r.date <= today && (r.repeat === 'daily' || r.date === today || !isDone(r, today)))
    .sort((a, b) => `${dayFor(a, today)}${a.time}`.localeCompare(`${dayFor(b, today)}${b.time}`))
}

/** Reminders that should be ringing at this minute. */
export function ringing(list: Reminder[], today: string, now: string): Reminder[] {
  return dueToday(list, today).filter((r) => !isDone(r, today) && (dayFor(r, today) < today || r.time <= now))
}
