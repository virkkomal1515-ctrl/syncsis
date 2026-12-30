/** Dates are local calendar days (YYYY-MM-DD) chosen by the browser, never server time. */
export type Level = 1 | 2 | 3

export interface User { id: string; name: string; email: string }
export interface Note { id: number; title: string; body: string; updated_at: string }
export interface JournalEntry { id: number; date: string; body: string }
export interface Reminder {
  id: number
  title: string
  /** The day it is due, or the first day for a daily reminder. */
  date: string
  time: string
  repeat: 'once' | 'daily'
  /** Days on which it was ticked off. */
  done: string[]
}
/** 3 is always the good end: clear head, high energy, good mood, slept well. */
export interface CheckIn {
  date: string
  head: Level | null
  energy: Level | null
  mood: Level | null
  sleep: Level | null
  body: string[]
}
export interface Period { id: number; start_date: string; end_date: string | null }

export interface AllData {
  notes: Note[]
  journal: JournalEntry[]
  reminders: Reminder[]
  checkins: CheckIn[]
  periods: Period[]
}
