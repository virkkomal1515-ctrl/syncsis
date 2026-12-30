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
import { Journal } from './pages/Journal.tsx'
import { Learn } from './pages/Learn.tsx'
import { Notes } from './pages/Notes.tsx'
import { Patterns } from './pages/Patterns.tsx'
import { Reminders } from './pages/Reminders.tsx'
import { SignIn } from './pages/SignIn.tsx'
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

export function App({ backend }: { backend: Backend }) {
  const [user, setUser] = useState<User | null | undefined>(undefined)

  // Supabase repeats this event whenever the tab regains focus, so ignore it unless the person changed.
  useEffect(() => backend.onUser((next) => setUser((old) => (old && old.id === next?.id ? old : next))), [backend])

  if (user === undefined) return <Loading />
  if (user === null) return <SignIn backend={backend} />
  return (
    <StoreProvider key={user.id} user={user} backend={backend} fallback={(error, retry) => <Loading error={error} retry={retry} />}>
      <Layout>
        <Routes>
          <Route path="/" element={<Today />} />
          <Route path="/reminders" element={<Reminders />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/cycle" element={<Cycle />} />
          <Route path="/patterns" element={<Patterns />} />
          <Route path="/learn/:slug?" element={<Learn />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
      <ReminderAlerts />
    </StoreProvider>
  )
}
