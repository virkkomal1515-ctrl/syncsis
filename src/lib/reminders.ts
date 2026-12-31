import { addDays } from './dates.ts'
import type { Reminder } from './types.ts'

export const hasPassed = (date: string, time: string, today: string, now: string) => date < today || (date === today && time <= now)
/** A daily reminder starts tomorrow if its time has passed, so it does not ring the moment it is saved. */
export const startDay = (time: string, today: string, now: string) => (hasPassed(today, time, today, now) ? addDays(today, 1) : today)

/** The day a reminder is about right now: today for daily ones, its own day otherwise. */
export const dayFor = (r: Reminder, today: string) => (r.repeat === 'daily' ? today : r.date)
/** The same list with one reminder ticked or unticked. */
export const tick = (list: Reminder[], id: number, day: string, done: boolean) =>
  list.map((r) => (r.id === id ? { ...r, done: [...r.done.filter((d) => d !== day), ...(done ? [day] : [])] } : r))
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
