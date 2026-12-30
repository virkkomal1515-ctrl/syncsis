import { daysBetween } from './lib/dates.ts'

const parse = (iso: string) => new Date(`${iso}T12:00:00`)

export const shortDate = (iso: string) => parse(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
export const longDate = (iso: string) =>
  parse(iso).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })

export function friendlyDate(iso: string, today: string) {
  const away = daysBetween(today, iso)
  if (away === 0) return 'Today'
  if (away === 1) return 'Tomorrow'
  if (away === -1) return 'Yesterday'
  return parse(iso).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
}

export const friendlyTime = (hhmm: string) =>
  new Date(`2000-01-01T${hhmm}`).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
