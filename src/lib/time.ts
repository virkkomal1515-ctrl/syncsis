/** Small sums on "HH:MM" times, for the time picker. */
const pad = (n: number) => String(n).padStart(2, '0')
const parts = (t: string) => [Number(t.slice(0, 2)), Number(t.slice(3))] as const
const make = (h: number, m: number) => `${pad((h + 24) % 24)}:${pad(m)}`

export const hour12 = (t: string) => parts(t)[0] % 12 || 12
export const stepHour = (t: string, by: number) => make(parts(t)[0] + by, parts(t)[1])

/** Moves to the next or last five minutes, and into the next hour when it has to. */
export function stepMinute(t: string, by: 1 | -1) {
  const [h, m] = parts(t)
  const to = by > 0 ? Math.floor(m / 5) * 5 + 5 : Math.ceil(m / 5) * 5 - 5
  return to > 55 ? make(h + 1, 0) : to < 0 ? make(h - 1, 55) : make(h, to)
}

export const withHalf = (t: string, half: 'AM' | 'PM') => make((parts(t)[0] % 12) + (half === 'PM' ? 12 : 0), parts(t)[1])

/** Typing 5 keeps AM or PM as it was. Typing 17 means 5 PM. */
export function withHour(t: string, n: number) {
  const [h, m] = parts(t)
  if (n > 23) return t
  return n > 12 || n === 0 ? make(n, m) : make((n % 12) + (h >= 12 ? 12 : 0), m)
}
export const withMinute = (t: string, n: number) => (n > 59 ? t : make(parts(t)[0], n))
