import { renderToString } from 'react-dom/server'
import { App } from './App'
import { loadDocument } from './content/legal'
import { I18nProvider } from './i18n/I18nProvider'
import { localeInfo, LOCALES } from './i18n/locales'
import { loadMessages, translate } from './i18n/messages'
import { setServerPath } from './location'
import { buildPath, ROUTES, type Route } from './paths'
import { headTags, pageMeta, sitemapXml } from './seo'

/** Used only by scripts/prerender.mjs: renders one page in one language to HTML, with its <head> tags. */
export async function renderPage(locale: string, route: Route) {
  const messages = await loadMessages(locale)
  const t = (key: string) => translate(messages, key)
  const document = route === 'privacy' || route === 'terms' ? await loadDocument(route, locale) : undefined
  setServerPath(route === 'notFound' ? '/404.html' : buildPath(locale, route))
  const html = renderToString(
    <I18nProvider initialLocale={locale} initialMessages={messages}>
      <App initialDocument={document} />
    </I18nProvider>,
  )
  const head = headTags(pageMeta(locale, route, t, document?.source), locale, route, t)
  return { html, head, dir: localeInfo(locale).dir, path: buildPath(locale, route) }
}

export const locales = LOCALES.map((l) => l.code)
export const routes = ROUTES
export { sitemapXml }
