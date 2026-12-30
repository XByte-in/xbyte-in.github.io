import { renderToString } from 'react-dom/server'
import { App } from './App'
import { hasDocument, loadDocument } from './content/documents'
import { I18nProvider } from './i18n/I18nProvider'
import { localeInfo, LOCALES } from './i18n/locales'
import { loadMessages, translate } from './i18n/messages'
import { setServerPath } from './location'
import { buildPath, routeLocales, ROUTES, type Route } from './paths'
import { headTags, pageMeta, sitemapXml } from './seo'

/** Used only by scripts/prerender.mjs: renders one page in one language to HTML, with its <head> tags. */
export async function renderPage(locale: string, route: Route) {
  const messages = await loadMessages(locale)
  const t = (key: string) => translate(messages, key)
  const document = hasDocument(route) ? await loadDocument(route, locale) : undefined
  setServerPath(route === 'notFound' ? '/404.html' : buildPath(locale, route))
  const html = renderToString(
    <I18nProvider initialLocale={locale} initialMessages={messages}>
      <App initialDocument={document} />
    </I18nProvider>,
  )
  const head = headTags(pageMeta(locale, route, t, document?.source), locale, route, t)
  return { html, head, dir: localeInfo(locale).dir, path: buildPath(locale, route) }
}

/** Every page of the site: each language's pages in turn, the English home page first. */
export const pages = LOCALES.flatMap(({ code }) => ROUTES.filter((route) => routeLocales(route).includes(code)).map((route) => ({ locale: code, route })))
export { sitemapXml }
