const DAY = 86_400_000

export function toISO(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

const utc = (iso: string) => Date.parse(`${iso}T00:00:00Z`)

export const addDays = (iso: string, n: number) =>
  new Date(utc(iso) + n * DAY).toISOString().slice(0, 10)

/** Whole days from a to b. */
export const daysBetween = (a: string, b: string) => Math.round((utc(b) - utc(a)) / DAY)

