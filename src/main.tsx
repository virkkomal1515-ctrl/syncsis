import '@fontsource-variable/atkinson-hyperlegible-next/index.css'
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
const backend = url && key ? supabaseBackend(createClient(url, key)) : demoBackend(localStorage)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <App backend={backend} />
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
)
