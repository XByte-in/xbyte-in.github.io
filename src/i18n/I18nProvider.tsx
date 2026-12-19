import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { localeInfo, resolveLocale } from './locales'
import { loadMessages, translate, type Messages } from './messages'

const STORAGE_KEY = 'xbyte.locale'

interface I18n {
  locale: string
  dir: 'ltr' | 'rtl'
  t: (key: string, vars?: Record<string, string | number>) => string
  setLocale: (code: string) => void
}

const I18nContext = createContext<I18n | null>(null)

function readSaved(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null // storage can be blocked; the browser language still works
  }
}

/** The language for this visit: ?lang= in the address, then a saved choice, then the browser's languages. */
export function detectLocale(): string {
  const param = new URLSearchParams(window.location.search).get('lang')
  const tags = navigator.languages?.length ? navigator.languages : [navigator.language]
  return resolveLocale(tags, readSaved(), param)
}

export function I18nProvider(props: { initialLocale: string; initialMessages: Messages; children: ReactNode }) {
  const [state, setState] = useState({ locale: props.initialLocale, messages: props.initialMessages })

  const setLocale = useCallback((code: string) => {
    try {
      localStorage.setItem(STORAGE_KEY, code)
    } catch {
      /* not saved; the choice still applies to this visit */
    }
    // A ?lang= in the address would win over the choice on the next load, so drop it.
    const url = new URL(window.location.href)
    if (url.searchParams.has('lang')) {
      url.searchParams.delete('lang')
      window.history.replaceState(null, '', url)
    }
    void loadMessages(code).then((messages) => setState({ locale: code, messages }))
  }, [])

  const value = useMemo<I18n>(
    () => ({
      locale: state.locale,
      dir: localeInfo(state.locale).dir,
      t: (key, vars) => translate(state.messages, key, vars),
      setLocale,
    }),
    [state, setLocale],
  )

  useEffect(() => {
    document.documentElement.lang = state.locale
    document.documentElement.dir = value.dir
  }, [state.locale, value.dir])

  return <I18nContext.Provider value={value}>{props.children}</I18nContext.Provider>
}

export function useI18n(): I18n {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n must be used inside I18nProvider')
  return value
}
