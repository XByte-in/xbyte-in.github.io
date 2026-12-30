import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { startAnalytics } from './analytics'
import { App } from './App'
import { hasDocument, loadDocument } from './content/documents'
import { detectLocale, I18nProvider } from './i18n/I18nProvider'
import { FALLBACK } from './i18n/locales'
import { loadMessages } from './i18n/messages'
import { buildPath, parsePath, routeLocales } from './paths'
import './styles.css'

// Which language? An address with a language in it ("/fr/…") says so itself. An address without one is the
// English page, unless this visitor reads another supported language (their saved choice, or their browser's
// languages): then the address is changed to that language's page, so the address always matches the text.
const { locale: addressLocale, route } = parsePath(window.location.pathname)
let locale = addressLocale ?? FALLBACK
if (!addressLocale && route !== 'notFound') {
  const wanted = detectLocale()
  if (routeLocales(route).includes(wanted)) locale = wanted // a guide stays in English for everyone
  if (locale !== FALLBACK || window.location.search)
    window.history.replaceState(null, '', buildPath(locale, route) + window.location.hash)
}

// Everything the first paint needs is loaded before it, so the page never flashes in English or half-empty.
const messages = await loadMessages(locale)
const initialDocument = hasDocument(route) ? await loadDocument(route, locale) : undefined

startAnalytics()

const app = (
  <StrictMode>
    <I18nProvider initialLocale={locale} initialMessages={messages}>
      <App initialDocument={initialDocument} />
    </I18nProvider>
  </StrictMode>
)

// The build writes each page's HTML into its file. When that HTML is this very page, React takes it over as it
// is; otherwise (another language was chosen, or the dev server, which has no built HTML) it draws the page.
const root = document.getElementById('root')!
if (root.hasChildNodes() && document.documentElement.dataset.prerendered === `${locale}:${route}`) hydrateRoot(root, app)
else {
  root.textContent = ''
  createRoot(root).render(app)
}

// Publishing replaces the site's files. A page opened before that still asks for the old ones when the visitor
// moves to a legal or game page or picks another language, and they are gone. Loading the address again gets the new
// version. This starts only after the first paint, so a file that is really missing cannot cause endless reloads.
window.addEventListener('vite:preloadError', () => {
  if (navigator.onLine) window.location.reload()
})
