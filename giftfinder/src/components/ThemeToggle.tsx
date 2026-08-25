import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { activeTheme, applyTheme, type ThemeChoice } from '../lib/theme'
import { springTight } from '../lib/motion'

export function ThemeToggle() {
  // The inline script in index.html has already resolved and applied the
  // theme before first paint; this just mirrors it into React state.
  const [theme, setTheme] = useState<ThemeChoice>(activeTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  function toggle() {
    const next: ThemeChoice = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    applyTheme(next)
  }

  return (
    <motion.button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.92 }}
      transition={springTight}
      className="grid size-10 place-items-center rounded-full text-ink-faint transition-colors hover:text-ink"
    >
      <motion.span
        key={theme}
        initial={{ opacity: 0, rotate: -35, scale: 0.7 }}
        animate={{ opacity: 1, rotate: 0, scale: 1 }}
        transition={springTight}
        className="grid place-items-center"
      >
        {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
      </motion.span>
    </motion.button>
  )
}

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.6v2.2M12 19.2v2.2M21.4 12h-2.2M4.8 12H2.6M18.6 5.4l-1.6 1.6M7 17l-1.6 1.6M18.6 18.6 17 17M7 7 5.4 5.4" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.5 14.2A8.6 8.6 0 0 1 9.8 3.5a8.6 8.6 0 1 0 10.7 10.7Z" />
    </svg>
  )
}
