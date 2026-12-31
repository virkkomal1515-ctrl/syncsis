import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Backend } from './lib/backend.ts'
import { toISO } from './lib/dates.ts'
import type { AllData, User } from './lib/types.ts'

interface Store {
  user: User
  backend: Backend
  data: AllData
  /** Today's date on this person's clock. Moves on by itself at midnight. */
  today: string
  /** "HH:MM" right now. */
  now: string
  /**
   * Saves something, then reloads. Shows a message and resolves to false if it fails.
   * `expect` shows the result right away, before the server answers.
   */
  run: (action: () => Promise<void>, expect?: (data: AllData) => AllData) => Promise<boolean>
}

const Context = createContext<Store | null>(null)
export const useStore = () => useContext(Context)!

const clock = () => {
  const d = new Date()
  return { today: toISO(d), now: d.toTimeString().slice(0, 5) }
}

export function StoreProvider({ user, backend, children, fallback }: {
  user: User
  backend: Backend
  children: ReactNode
  fallback: (error: string | null, retry: () => void) => ReactNode
}) {
  const [data, setData] = useState<AllData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [time, setTime] = useState(clock)

  // Counts loads and changes, so a slow old answer can never replace a newer one.
  const turn = useRef(0)

  const reload = useCallback(async (quiet = false) => {
    const mine = ++turn.current
    try {
      const fresh = await backend.load()
      if (mine !== turn.current) return
      setData(fresh)
      if (!quiet) setError(null)
    } catch (e) {
      if (!quiet) setError((e as Error).message)
    }
  }, [backend])

  useEffect(() => { void reload() }, [reload])
  // Something may have been saved on another phone or tab while this one was in the background.
  useEffect(() => {
    const back = () => { if (document.visibilityState === 'visible') void reload(true) }
    document.addEventListener('visibilitychange', back)
    return () => document.removeEventListener('visibilitychange', back)
  }, [reload])
  useEffect(() => {
    const id = setInterval(() => setTime((old) => {
      const next = clock()
      return next.now === old.now && next.today === old.today ? old : next
    }), 5000)
    return () => clearInterval(id)
  }, [])

  const run = useCallback(async (action: () => Promise<void>, expect?: (data: AllData) => AllData) => {
    if (expect) {
      turn.current++
      setData((old) => old && expect(old))
    }
    try {
      await action()
    } catch (e) {
      if (expect) await reload(true)
      setError((e as Error).message)
      return false
    }
    await reload()
    return true
  }, [reload])

  if (!data) return fallback(error, () => void reload())
  return (
    <Context value={{ user, backend, data, run, ...time }}>
      {children}
      <Snackbar open={error !== null} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity="error" variant="filled" onClose={() => setError(null)}>{error}</Alert>
      </Snackbar>
    </Context>
  )
}
