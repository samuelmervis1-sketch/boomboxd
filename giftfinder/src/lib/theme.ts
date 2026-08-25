const STORAGE_KEY = 'gf-theme'

export type ThemeChoice = 'light' | 'dark'

/** What the OS is asking for, when the user hasn't overridden it. */
export function systemTheme(): ThemeChoice {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function storedTheme(): ThemeChoice | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

export function activeTheme(): ThemeChoice {
  return storedTheme() ?? systemTheme()
}

export function applyTheme(theme: ThemeChoice) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Private browsing — the choice just won't survive a reload.
  }
}
