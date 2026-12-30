import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout.tsx'
import { ReminderAlerts } from './components/ReminderAlerts.tsx'
import type { Backend } from './lib/backend.ts'
import type { User } from './lib/types.ts'
import { Cycle } from './pages/Cycle.tsx'
import { Learn } from './pages/Learn.tsx'
import { SignIn } from './pages/SignIn.tsx'
import { Things } from './pages/Things.tsx'
import { Today } from './pages/Today.tsx'
import { StoreProvider } from './store.tsx'

const centered = { minHeight: '100dvh', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 2, p: 3, textAlign: 'center' }

function Loading({ error, retry }: { error?: string | null; retry?: () => void }) {
  return (
    <Box sx={centered}>
      {error ? (
        <>
          <Typography role="alert">{error}</Typography>
          <Button variant="contained" onClick={retry}>Try again</Button>
        </>
      ) : <CircularProgress aria-label="Loading" />}
    </Box>
  )
}

const DEMO_KEY = 'syncsis-in-demo'

/** `accounts` is null until Supabase is connected, and then only the demo can be opened. */
export function App({ accounts, demo }: { accounts: Backend | null; demo: Backend }) {
  const [inDemo, setInDemo] = useState(() => sessionStorage.getItem(DEMO_KEY) === 'yes')
  const [user, setUser] = useState<User | null | undefined>(undefined)
  const backend = inDemo ? demo : accounts

  // Supabase repeats this event whenever the tab regains focus, so ignore it unless the person changed.
  useEffect(() => {
    setUser(undefined)
    return backend?.onUser((next) => setUser((old) => (old && old.id === next?.id ? old : next)))
  }, [backend])

  const openDemo = (open: boolean) => {
    sessionStorage.setItem(DEMO_KEY, open ? 'yes' : 'no')
    setInDemo(open)
  }

  if (!backend || user === null) return <SignIn accounts={accounts} tryDemo={() => openDemo(true)} />
  if (user === undefined) return <Loading />
  return (
    <StoreProvider key={user.id} user={user} backend={backend} fallback={(error, retry) => <Loading error={error} retry={retry} />}>
      <Layout leave={() => (inDemo ? openDemo(false) : void backend.signOut())}>
        <Routes>
          <Route path="/" element={<Today />} />
          <Route path="/things/:tab?" element={<Things />} />
          <Route path="/cycle" element={<Cycle />} />
          <Route path="/learn/:slug?" element={<Learn />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
      <ReminderAlerts />
    </StoreProvider>
  )
}
