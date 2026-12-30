import type { AllData, CheckIn, JournalEntry, Note, Period, Reminder, User } from './types.ts'

export interface Fields {
  notes: Pick<Note, 'title' | 'body'>
  journal: Omit<JournalEntry, 'id'>
  reminders: Omit<Reminder, 'id' | 'done'>
  periods: Omit<Period, 'id'>
}
export type Table = keyof Fields

/** Everything the screens need from storage. Supabase is the real one; the demo keeps it in the browser. */
export interface Backend {
  isDemo: boolean
  /** Calls back with the signed-in user now and whenever it changes. Returns an unsubscribe function. */
  onUser(callback: (user: User | null) => void): () => void
  signIn(email: string, password: string): Promise<void>
  /** Resolves to true when the person has to confirm their email before signing in. */
  signUp(name: string, email: string, password: string): Promise<boolean>
  signOut(): Promise<void>
  load(): Promise<AllData>
  save<T extends Table>(table: T, values: Fields[T], id?: number): Promise<void>
  remove(table: Table, id: number): Promise<void>
  setDone(id: number, date: string, done: boolean): Promise<void>
  saveCheckIn(checkin: CheckIn): Promise<void>
}
