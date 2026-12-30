import '@fontsource-variable/nunito/index.css'
import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import { createClient } from '@supabase/supabase-js'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App.tsx'
import { demoBackend } from './lib/demoBackend.ts'
import { supabaseBackend } from './lib/supabaseBackend.ts'
import { theme } from './theme.ts'

const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } = import.meta.env
/** Null until .env.local has the two Supabase values. Then sign-in works for real. */
const accounts = url && key ? supabaseBackend(createClient(url, key)) : null
const demo = demoBackend(localStorage)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <App accounts={accounts} demo={demo} />
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
)
