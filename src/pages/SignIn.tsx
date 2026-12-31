import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useState, type FormEvent } from 'react'
import { Face } from '../components/Face.tsx'
import type { Backend } from '../lib/backend.ts'
import { colors } from '../theme.ts'

export function SignIn({ accounts, tryDemo }: { accounts: Backend | null; tryDemo: () => void }) {
  const [isNew, setIsNew] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(
    // A confirmation link that is too old comes back with the reason in the address.
    () => (/error=/.test(window.location.hash) ? { kind: 'error', text: 'That email link is too old or was already used. Try signing in.' } : null),
  )

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!accounts) return
    setBusy(true)
    setMessage(null)
    try {
      if (!isNew) await accounts.signIn(email, password)
      else if (await accounts.signUp(name.trim(), email, password)) {
        setIsNew(false)
        setMessage({ kind: 'success', text: `We sent a link to ${email}. Open it, then sign in here.` })
      }
    } catch (err) {
      setMessage({ kind: 'error', text: (err as Error).message })
    }
    setBusy(false)
  }

  return (
    <Box sx={{ minHeight: '100dvh', display: 'grid', gridTemplateColumns: { md: '1fr 1fr' }, gridTemplateRows: { xs: 'auto 1fr', md: '1fr' } }}>
      <Box sx={{ bgcolor: colors.blush, p: { xs: 3, md: 8 }, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Typography sx={{ fontWeight: 800, fontSize: '1.7rem', letterSpacing: '-0.03em' }}>SyncSis</Typography>
        <Box sx={{ display: 'flex', gap: 1.5, my: { xs: 2, md: 5 } }}>
          <Face mood="foggy" size={72} /><Face mood="tired" size={72} /><Face mood="good" size={72} />
        </Box>
        <Typography variant="h1" sx={{ maxWidth: 420 }}>Foggy day? I&apos;ll remember it for you.</Typography>
        <Typography color="text.secondary" sx={{ mt: 1.5, maxWidth: 420 }}>
          Tap how you feel. Type what you can&apos;t forget. That is all you have to do.
        </Typography>
      </Box>
      <Box sx={{ p: { xs: 3, md: 8 }, display: 'grid', alignContent: { xs: 'start', md: 'center' } }}>
        <Stack component="form" onSubmit={submit} spacing={2.5} sx={{ width: '100%', maxWidth: 380 }}>
          <Typography variant="h2" component="h2">{isNew ? 'Create your account' : 'Sign in'}</Typography>
          {!accounts && (
            <Alert severity="warning">
              Accounts are off because Supabase is not connected yet. Follow &quot;Connect Supabase&quot; in the README, or look around in the demo.
            </Alert>
          )}
          {message && <Alert severity={message.kind}>{message.text}</Alert>}
          {isNew && <TextField label="Your name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} slotProps={{ htmlInput: { maxLength: 80 } }} />}
          <TextField label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextField
            label="Password" type="password" autoComplete={isNew ? 'new-password' : 'current-password'} required value={password}
            helperText={isNew ? 'At least 8 characters.' : undefined}
            onChange={(e) => setPassword(e.target.value)} slotProps={{ htmlInput: { minLength: isNew ? 8 : undefined } }}
          />
          <Button type="submit" variant="contained" size="large" disabled={busy || !accounts}>{isNew ? 'Create account' : 'Sign in'}</Button>
          <Button onClick={() => { setIsNew(!isNew); setMessage(null) }}>{isNew ? 'I already have an account' : 'I am new here'}</Button>
          <Button variant={accounts ? 'text' : 'outlined'} onClick={tryDemo}>Just looking? Try the demo</Button>
        </Stack>
      </Box>
    </Box>
  )
}
