import type { AuthError, PostgrestError, SupabaseClient } from '@supabase/supabase-js'
import type { Backend } from './backend.ts'

/** Turns the errors people can fix into plain words. */
function explain(e: PostgrestError | AuthError): Error {
  if (e.message.includes('periods_no_overlap')) return new Error('Those days overlap a period you already logged.')
  if (e.message.includes('periods_end_after_start')) return new Error('The last day has to be on or after the first day.')
  if (/failed to fetch|networkerror|load failed/i.test(e.message)) return new Error('No connection. Check your internet and try again.')
  if (/invalid login credentials/i.test(e.message)) return new Error('That email and password do not match. Check them and try again.')
  if (/email not confirmed/i.test(e.message)) return new Error('Open the link in the email we sent you first. Then sign in here.')
  if (/rate limit/i.test(e.message)) return new Error('Too many emails for now. Wait an hour and try again.')
  if (e.name.startsWith('Auth')) return new Error(e.message)
  console.error(e)
  return new Error('That did not save or load. Try again in a moment.')
}

type Result = { data: unknown; error: PostgrestError | AuthError | null }

async function check<R extends Result>(request: PromiseLike<R>) {
  const result = await request
  if (result.error) throw explain(result.error)
  return result.data as Extract<R, { error: null }>['data']
}

const PAGE = 1000

export function supabaseBackend(sb: SupabaseClient): Backend {
  // Supabase returns at most 1,000 rows at a time, and ticked-off reminders pass that within a year.
  async function all(table: string, columns: string, order: string[]): Promise<any[]> {
    const rows: any[] = []
    for (;;) {
      let query = sb.from(table).select(columns)
      for (const column of order) query = query.order(column)
      const page = (await check(query.range(rows.length, rows.length + PAGE - 1))) as any[]
      rows.push(...page)
      if (page.length < PAGE) return rows
    }
  }

  return {
    isDemo: false,

    onUser(callback) {
      const { data } = sb.auth.onAuthStateChange((_event, session) => {
        const u = session?.user
        callback(u ? { id: u.id, name: u.user_metadata.name ?? '', email: u.email ?? '' } : null)
      })
      return () => data.subscription.unsubscribe()
    },
    async signIn(email, password) {
      await check(sb.auth.signInWithPassword({ email, password }))
    },
    async signUp(name, email, password) {
      const { session, user } = await check(
        sb.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: window.location.origin } }),
      )
      // Supabase does not say so, but a user with no identities means the email is already taken.
      if (!session && user?.identities?.length === 0) throw new Error('You already have an account with this email. Sign in instead.')
      return !session
    },
    async signOut() {
      const { error } = await sb.auth.signOut({ scope: 'local' })
      if (error) throw explain(error)
    },

    async load() {
      const [notes, journal, reminders, done, checkins, periods] = await Promise.all([
        all('notes', 'id, title, body, updated_at', ['id']),
        all('journal', 'id, date, body', ['id']),
        all('reminders', 'id, title, date, time, repeat', ['id']),
        all('reminder_done', 'reminder_id, date', ['reminder_id', 'date']),
        all('checkins', 'date, head, energy, mood, sleep, body', ['date']),
        all('periods', 'id, start_date, end_date', ['id']),
      ])
      const doneBy = new Map<number, string[]>()
      for (const d of done) doneBy.set(d.reminder_id, [...(doneBy.get(d.reminder_id) ?? []), d.date])
      return { notes, journal, reminders: reminders.map((r) => ({ ...r, done: doneBy.get(r.id) ?? [] })), checkins, periods }
    },

    async save(table, values, id) {
      const row = table === 'notes' ? { ...values, updated_at: new Date().toISOString() } : values
      await check(id ? sb.from(table).update(row).eq('id', id) : sb.from(table).insert(row))
    },
    async remove(table, id) {
      await check(sb.from(table).delete().eq('id', id))
    },
    async setDone(id, date, done) {
      await check(done
        ? sb.from('reminder_done').upsert({ reminder_id: id, date }, { onConflict: 'reminder_id,date', ignoreDuplicates: true })
        : sb.from('reminder_done').delete().eq('reminder_id', id).eq('date', date))
    },
    async saveCheckIn(checkin) {
      await check(sb.from('checkins').upsert(checkin, { onConflict: 'user_id,date' }))
    },
  }
}
