import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useState, type FormEvent } from 'react'
import { Sun } from '../components/Sun.tsx'
import type { Backend } from '../lib/backend.ts'
import { colors } from '../theme.ts'

export function SignIn({ backend }: { backend: Backend }) {
  const [isNew, setIsNew] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMessage(null)
    try {
      if (!isNew) await backend.signIn(email, password)
      else if (await backend.signUp(name.trim(), email, password)) {
        setIsNew(false)
        setMessage({ kind: 'success', text: `We sent a link to ${email}. Open it, then sign in here.` })
      }
    } catch (err) {
      setMessage({ kind: 'error', text: (err as Error).message })
    }
    setBusy(false)
  }

  return (
    <Box sx={{ minHeight: '100dvh', display: 'grid', gridTemplateColumns: { md: '1.1fr 1fr' } }}>
      <Box sx={{ bgcolor: colors.plum, color: '#fff', p: { xs: 3, md: 8 }, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Typography sx={{ fontWeight: 800, fontSize: '1.45rem', letterSpacing: '-0.03em' }}>Syncsis</Typography>
        <Box sx={{ display: 'flex', gap: { xs: 2, md: 4 }, my: { xs: 3, md: 6 } }}>
          {([1, 2, 3] as const).map((l) => <Sun key={l} level={l} size={72} />)}
        </Box>
        <Typography variant="h1" sx={{ maxWidth: 440 }}>Foggy day? Let this do the remembering.</Typography>
        <Typography sx={{ mt: 2, maxWidth: 440, color: '#D9CFDD' }}>
          Notes, reminders, a journal and a quick daily check-in that shows you what your body keeps repeating.
        </Typography>
      </Box>
      <Box sx={{ p: { xs: 3, md: 8 }, display: 'grid', alignContent: 'center' }}>
        <Stack component="form" onSubmit={submit} spacing={2.5} sx={{ width: '100%', maxWidth: 380 }}>
          <Typography variant="h2" component="h2">{isNew ? 'Create your account' : 'Sign in'}</Typography>
          {message && <Alert severity={message.kind}>{message.text}</Alert>}
          {isNew && <TextField label="Your name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} slotProps={{ htmlInput: { maxLength: 80 } }} />}
          <TextField label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextField
            label="Password" type="password" autoComplete={isNew ? 'new-password' : 'current-password'} required value={password}
            helperText={isNew ? 'At least 8 characters.' : undefined}
            onChange={(e) => setPassword(e.target.value)} slotProps={{ htmlInput: { minLength: isNew ? 8 : undefined } }}
          />
          <Button type="submit" variant="contained" size="large" disabled={busy}>{isNew ? 'Create account' : 'Sign in'}</Button>
          <Button onClick={() => { setIsNew(!isNew); setMessage(null) }}>{isNew ? 'I already have an account' : 'I am new here'}</Button>
        </Stack>
      </Box>
    </Box>
  )
}
