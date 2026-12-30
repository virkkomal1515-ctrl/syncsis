import type { Backend } from './backend.ts'
import { addDays, toISO } from './dates.ts'
import { clockOf } from './understand.ts'
import type { AllData, CheckIn, User } from './types.ts'

const KEY = 'syncsis-demo-2'
const user: User = { id: 'demo', name: '', email: 'demo@example.com' }

/** Made-up data, so every screen has something to show. */
export function sampleData(today: string, laundryTime = '18:00'): AllData {
  const ago = (n: number) => addDays(today, -n)
  const starts = [82, 49, 11]
  const checkins: CheckIn[] = []
  for (let n = 85; n >= 1; n--) {
    if (n % 6 === 0) continue // nobody checks in every day
    const before = starts.some((s) => n > s && n <= s + 7)
    const badSleep = n % 7 === 2
    checkins.push({
      date: ago(n),
      head: before ? (n % 4 ? 1 : 2) : badSleep ? 1 : n % 5 ? 3 : 2,
      energy: before ? 1 : n % 2 ? 3 : 2,
      mood: before && n % 3 ? 1 : 3,
      sleep: badSleep ? 1 : n % 2 ? 3 : 2,
      body: before ? ['Bloated'] : [],
    })
  }
  return {
    notes: [{ id: 1, title: 'Where I kept things', body: 'Spare keys: blue bowl.\nPassport: second drawer.', updated_at: new Date().toISOString() }],
    journal: [{ id: 2, date: ago(1), body: 'Slow start, but the walk helped.' }],
    reminders: [
      { id: 3, title: 'Take morning tablet', date: ago(30), time: '08:30', repeat: 'daily', done: [today] },
      { id: 9, title: 'Fold the laundry', date: today, time: laundryTime, repeat: 'once', done: [] },
      { id: 4, title: 'Send the invoice', date: addDays(today, 2), time: '17:00', repeat: 'once', done: [] },
    ],
    checkins,
    periods: starts.map((s, i) => ({ id: 5 + i, start_date: ago(s), end_date: ago(s - 4) })),
  }
}

export function demoBackend(storage: Pick<Storage, 'getItem' | 'setItem'>): Backend {
  const read = (): AllData => {
    const saved = storage.getItem(KEY)
    if (saved) return JSON.parse(saved)
    // Two hours away, so nothing rings the moment someone opens the demo.
    const soon = new Date(Date.now() + 2 * 3_600_000)
    const today = toISO(new Date())
    const fresh = sampleData(today, toISO(soon) === today ? clockOf(soon) : '23:59')
    storage.setItem(KEY, JSON.stringify(fresh))
    return fresh
  }
  const change = async (edit: (d: AllData) => void) => {
    const d = read()
    edit(d)
    storage.setItem(KEY, JSON.stringify(d))
  }

  return {
    isDemo: true,
    onUser(callback) {
      callback(user)
      return () => {}
    },
    signIn: async () => {},
    signUp: async () => false,
    signOut: async () => {},
    load: async () => read(),
    save: (table, values, id) => change((d) => {
      if (table === 'periods') {
        const p = values as unknown as AllData['periods'][number]
        const end = p.end_date ?? '9999-12-31'
        if (end < p.start_date) throw new Error('The last day has to be on or after the first day.')
        if (d.periods.some((o) => o.id !== id && o.start_date <= end && (o.end_date ?? '9999-12-31') >= p.start_date)) {
          throw new Error('Those days overlap a period you already logged.')
        }
      }
      const rows = d[table] as any[]
      const row = table === 'notes' ? { ...values, updated_at: new Date().toISOString() } : values
      if (id) d[table] = rows.map((r) => (r.id === id ? { ...r, ...row } : r)) as any
      else rows.push({ ...(table === 'reminders' && { done: [] }), ...row, id: Date.now() })
    }),
    remove: (table, id) => change((d) => { d[table] = (d[table] as any[]).filter((r) => r.id !== id) as any }),
    setDone: (id, date, done) => change((d) => {
      const r = d.reminders.find((x) => x.id === id)
      if (r) r.done = [...r.done.filter((x) => x !== date), ...(done ? [date] : [])]
    }),
    saveCheckIn: (c) => change((d) => { d.checkins = [...d.checkins.filter((x) => x.date !== c.date), c] }),
  }
}
