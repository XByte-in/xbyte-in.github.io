import { FALLBACK } from '../i18n/locales'
import type { Route } from '../paths'

/** The pages whose text is a file of its own: the legal pages, each game's page and the guides. */
export type DocumentRoute = Exclude<Route, 'home' | 'work-with-us' | 'notFound'>
export interface PageDocument {
  route: DocumentRoute
  /** The language the text is actually in: English when the asked-for language has no page. */
  locale: string
  source: string
}

const documents = import.meta.glob<string>('./{legal,games,guides}/*/*.md', { query: '?raw', import: 'default' })
/** Where a page's text is, relative to this folder. */
export const documentFile = (route: DocumentRoute, locale: string) =>
  route.includes('/') ? `./${route.replace('/', `/${locale}/`)}.md` : `./legal/${locale}/${route}.md`

export const hasDocument = (route: Route): route is DocumentRoute => route !== 'home' && route !== 'work-with-us' && route !== 'notFound'

/** Loads a page's text in the given language; a language without one gets the English page. */
export async function loadDocument(route: DocumentRoute, locale: string): Promise<PageDocument> {
  const own = documents[documentFile(route, locale)]
  if (own) {
    try {
      return { route, locale, source: await own() }
    } catch {
      /* fall through to English */
    }
  }
  return { route, locale: FALLBACK, source: await documents[documentFile(route, FALLBACK)]() }
}
