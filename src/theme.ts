import { createTheme } from '@mui/material/styles'

/** Morning mist, plum ink and one marigold sun. Petal pink is only ever used for period days. */
export const colors = {
  mist: '#DDE5EC', sheet: '#F7F9FB', plum: '#38203F', slate: '#5B5068', sun: '#F2AE2E', petal: '#C23F68',
}

const font = '"Atkinson Hyperlegible Next Variable", system-ui, sans-serif'

export const theme = createTheme({
  palette: {
    primary: { main: colors.plum },
    secondary: { main: colors.sun, contrastText: colors.plum },
    error: { main: '#A8323E' },
    background: { default: colors.mist, paper: colors.sheet },
    text: { primary: colors.plum, secondary: colors.slate },
  },
  shape: { borderRadius: 10 },
  // Atkinson Hyperlegible was drawn to be easy to read, which matters most on a foggy day.
  typography: {
    fontFamily: font,
    fontSize: 15,
    h1: { fontSize: 'clamp(1.9rem, 5vw, 2.6rem)', fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.02em' },
    h2: { fontSize: '1.3rem', fontWeight: 700, lineHeight: 1.3 },
    h3: { fontSize: '1.08rem', fontWeight: 700, lineHeight: 1.35 },
    body1: { lineHeight: 1.55 },
    button: { textTransform: 'none', fontWeight: 650 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { minHeight: 44, borderRadius: 22, paddingInline: 20 } } },
    MuiPaper: { defaultProps: { elevation: 0 } },
    MuiButtonBase: { styleOverrides: { root: { '&.Mui-focusVisible': { outline: `3px solid ${colors.sun}`, outlineOffset: 2 } } } },
    MuiCssBaseline: {
      styleOverrides: { '@media (prefers-reduced-motion: reduce)': { '*': { transition: 'none !important', animation: 'none !important' } } },
    },
  },
})
