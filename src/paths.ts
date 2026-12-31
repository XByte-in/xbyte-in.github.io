import { games } from './data/games'
import { guides } from './data/guides'
import { FALLBACK, isSupported } from './i18n/locales'

/**
 * Page addresses. Every language has its own address so search engines can index each one: English is at the
 * root ("/", "/privacy/", "/games/brainiac/") and every other language under its code ("/fr/", "/fr/privacy/").
 */
export type Route = 'home' | 'work-with-us' | 'privacy' | 'terms' | 'notFound' | `games/${string}` | `guides/${string}`
export const ROUTES: Exclude<Route, 'notFound'>[] = [
  'home', 'work-with-us', 'privacy', 'terms',
  ...games.map((game) => `games/${game.id}` as const),
  ...guides.map((guide) => `guides/${guide.id}` as const),
]

/** The language prefix in an address (null when there is none, which means English) and the page it names. */
export function parsePath(pathname: string): { locale: string | null; route: Route } {
  const parts = pathname.replace(/index\.html$/, '').split('/').filter(Boolean)
  let locale: string | null = null
  if (parts.length && parts[0] !== FALLBACK && isSupported(parts[0])) locale = parts.shift()!
  const rest = parts.join('/')
  const route: Route = rest === '' ? 'home' : rest !== 'home' ? (ROUTES.find((known) => known === rest) ?? 'notFound') : 'notFound'
  return { locale, route }
}

/** Puts a site address written for English ("/privacy/", "/#games") under a language's prefix. */
export function localizeHref(locale: string, href: string): string {
  return locale === FALLBACK ? href : `/${locale}${href}`
}

export function buildPath(locale: string, route: Route): string {
  return localizeHref(locale, route === 'home' || route === 'notFound' ? '/' : `/${route}/`)
}
