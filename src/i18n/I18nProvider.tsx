import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { navigate, useLocation } from '../location'
import { buildPath, parsePath, routeLocales } from '../paths'
import { FALLBACK, localeInfo, resolveLocale } from './locales'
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

/**
 * The language for a visit that arrives at an address with no language in it: ?lang= in the address, then a
 * choice saved earlier, then the browser's languages, then English.
 */
export function detectLocale(): string {
  const param = new URLSearchParams(window.location.search).get('lang')
  const tags = navigator.languages?.length ? navigator.languages : [navigator.language]
  return resolveLocale(tags, readSaved(), param)
}

/**
 * The language shown is the one in the address ("/fr/…"; none means English). The provider holds that language's
 * texts and loads another set when the address moves to a different language.
 */
export function I18nProvider(props: { initialLocale: string; initialMessages: Messages; children: ReactNode }) {
  const [state, setState] = useState({ locale: props.initialLocale, messages: props.initialMessages })
  const addressLocale = useLocation().locale ?? FALLBACK

  useEffect(() => {
    if (addressLocale === state.locale) return
    let current = true
    void loadMessages(addressLocale).then((messages) => {
      if (current) setState({ locale: addressLocale, messages })
    })
    return () => {
      current = false
    }
  }, [addressLocale, state.locale])

  const setLocale = useCallback((code: string) => {
    try {
      localStorage.setItem(STORAGE_KEY, code)
    } catch {
      /* not saved; the choice still applies to this visit */
    }
    const { route } = parsePath(window.location.pathname)
    navigate(buildPath(code, route !== 'notFound' && routeLocales(route).includes(code) ? route : 'home') + window.location.hash, { replace: true })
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
