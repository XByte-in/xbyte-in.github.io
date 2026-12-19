import { useCallback, useSyncExternalStore } from 'react'

/**
 * Light or dark theme. The default is the browser's own setting, and the page keeps following it when it
 * changes. The header switch overrides it; the choice is saved, and choosing the browser's current theme again
 * clears the saved choice, so the page goes back to following the browser.
 */
export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'xbyte.theme'
const browserDark = () => window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()

/** The theme to show: an explicit choice if there is one, otherwise the browser's. */
export function resolveTheme(choice: string | null | undefined, browserPrefersDark: boolean): Theme {
  if (choice === 'light' || choice === 'dark') return choice
  return browserPrefersDark ? 'dark' : 'light'
}

/** What to save after the visitor picks a theme: nothing when it is what the browser asks for anyway. */
export function choiceToSave(picked: Theme, browserPrefersDark: boolean): Theme | null {
  return picked === resolveTheme(null, browserPrefersDark) ? null : picked
}

function current(): Theme {
  return resolveTheme(document.documentElement.dataset.theme, browserDark().matches)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const media = browserDark()
  media.addEventListener('change', listener)
  return () => {
    listeners.delete(listener)
    media.removeEventListener('change', listener)
  }
}

function pick(theme: Theme) {
  const choice = choiceToSave(theme, browserDark().matches)
  if (choice) document.documentElement.dataset.theme = choice
  else delete document.documentElement.dataset.theme
  try {
    if (choice) localStorage.setItem(STORAGE_KEY, choice)
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* not saved; the choice still applies to this visit */
  }
  listeners.forEach((listener) => listener())
}

export function useTheme(): { theme: Theme; toggle: () => void } {
  // The HTML built ahead of time cannot know the visitor's theme; it is drawn as light and corrected at once.
  const theme = useSyncExternalStore<Theme>(subscribe, current, () => 'light')
  const toggle = useCallback(() => pick(current() === 'dark' ? 'light' : 'dark'), [])
  return { theme, toggle }
}
