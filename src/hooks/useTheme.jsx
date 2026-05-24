import { createContext, useContext, useState, useEffect } from 'react'

const PALETTES = {
  evergreen: { h: 160 },
  teal:      { h: 174 },
  cobalt:    { h: 220 },
}

function buildThemeVars(palette, dark) {
  const h = PALETTES[palette]?.h ?? 160
  if (dark) return {
    '--color-bg':           '#0C1210',
    '--color-surface':      '#131A17',
    '--color-surface-el':   '#1B2420',
    '--color-surface-muted':'#0F1714',
    '--color-border':       '#1F2C27',
    '--color-border-strong':'#283832',
    '--color-text':         '#E6EDEA',
    '--color-text-muted':   '#8FA39C',
    '--color-text-faint':   '#556860',
    '--color-primary':      `oklch(64% 0.14 ${h})`,
    '--color-primary-hover':`oklch(68% 0.14 ${h})`,
    '--color-primary-soft': `oklch(20% 0.06 ${h})`,
    '--color-primary-ink':  `oklch(82% 0.10 ${h})`,
    '--color-success':      `oklch(64% 0.14 ${h})`,
    '--color-warning':      '#F59E0B',
    '--color-danger':       '#E05252',
    '--color-info':         '#5B8DEF',
    '--color-whatsapp':     '#25D366',
    '--shadow':             '0 2px 4px rgba(0,0,0,.4),0 8px 24px rgba(0,0,0,.3)',
    '--shadow-sm':          '0 1px 3px rgba(0,0,0,.4)',
  }
  return {
    '--color-bg':           '#F5F8F6',
    '--color-surface':      '#FFFFFF',
    '--color-surface-el':   '#FFFFFF',
    '--color-surface-muted':`oklch(96% 0.01 ${h})`,
    '--color-border':       `oklch(91% 0.02 ${h})`,
    '--color-border-strong':`oklch(85% 0.03 ${h})`,
    '--color-text':         '#0F1A14',
    '--color-text-muted':   '#5A6761',
    '--color-text-faint':   '#8B978F',
    '--color-primary':      `oklch(42% 0.14 ${h})`,
    '--color-primary-hover':`oklch(38% 0.14 ${h})`,
    '--color-primary-soft': `oklch(95% 0.04 ${h})`,
    '--color-primary-ink':  `oklch(28% 0.10 ${h})`,
    '--color-success':      `oklch(42% 0.14 ${h})`,
    '--color-warning':      '#B45309',
    '--color-danger':       '#B91C1C',
    '--color-info':         '#1D4ED8',
    '--color-whatsapp':     '#25D366',
    '--shadow':             '0 1px 3px rgba(15,26,20,.05),0 6px 20px rgba(15,26,20,.07)',
    '--shadow-sm':          '0 1px 3px rgba(15,26,20,.06)',
  }
}

const LS_KEY = 'pl-theme-v1'
const DEFAULTS = { palette: 'evergreen', dark: false, lang: 'en' }

const ThemeContext = createContext({ ...DEFAULTS, toggleDark: () => {}, toggleLang: () => {}, setPalette: () => {} })

export function ThemeProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(LS_KEY)
      return saved ? { ...DEFAULTS, ...JSON.parse(saved) } : DEFAULTS
    } catch { return { ...DEFAULTS } }
  })

  useEffect(() => {
    const vars = buildThemeVars(state.palette, state.dark)
    const root = document.documentElement
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v))
    root.setAttribute('data-theme', state.dark ? 'dark' : 'light')
    document.body.style.background = state.dark ? '#0C1210' : '#F5F8F6'
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)) } catch {}
  }, [state])

  const toggleDark = () => setState(s => ({ ...s, dark: !s.dark }))
  const toggleLang = () => setState(s => ({ ...s, lang: s.lang === 'en' ? 'bn' : 'en' }))
  const setPalette = palette => setState(s => ({ ...s, palette }))

  return (
    <ThemeContext.Provider value={{ ...state, toggleDark, toggleLang, setPalette }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}

export const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯']
export const toBn = n => String(n).replace(/\d/g, d => BN_DIGITS[+d])
export const numFmt = (lang, n) => lang === 'bn' ? toBn(n) : n
