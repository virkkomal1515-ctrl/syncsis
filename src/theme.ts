import { createTheme } from '@mui/material/styles'

/** Light pink and white, with berry for words and buttons. */
export const colors = {
  blush: '#FDE8F1', pink: '#FBCFE4', line: '#F5BCD6', berry: '#A3154F', ink: '#3B0A22', soft: '#6F4256',
}

export const theme = createTheme({
  palette: {
    primary: { main: colors.berry },
    error: { main: '#A8321E' },
    background: { default: '#FFFFFF', paper: '#FFFFFF' },
    text: { primary: colors.ink, secondary: colors.soft },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: '"Nunito Variable", system-ui, sans-serif',
    fontSize: 15,
    h1: { fontSize: 'clamp(1.7rem, 5vw, 2.2rem)', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.02em' },
    h2: { fontSize: '1.25rem', fontWeight: 800, lineHeight: 1.3 },
    h3: { fontSize: '1.05rem', fontWeight: 700, lineHeight: 1.35 },
    body1: { lineHeight: 1.5 },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { minHeight: 44, borderRadius: 22, paddingInline: 20 } } },
    MuiPaper: { defaultProps: { elevation: 0 } },
    MuiButtonBase: { styleOverrides: { root: { fontFamily: 'inherit', '&.Mui-focusVisible': { outline: `3px solid ${colors.berry}`, outlineOffset: 2 } } } },
    MuiCssBaseline: {
      styleOverrides: { '@media (prefers-reduced-motion: reduce)': { '*': { transition: 'none !important', animation: 'none !important' } } },
    },
  },
})
