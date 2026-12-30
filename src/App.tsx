import { useCallback, useEffect, useState } from 'react'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Home } from './components/Home'
import { LegalPage } from './components/LegalPage'
import type { LegalDocument } from './content/legal'
import { useI18n } from './i18n/I18nProvider'
import { scrollToTarget, useLocation } from './location'
import { Link } from './router'
import { applyHead, pageMeta } from './seo'

export function App({ initialDocument }: { initialDocument?: LegalDocument }) {
  const { locale, t } = useI18n()
  const { route, key } = useLocation()
  const [legal, setLegal] = useState<LegalDocument | undefined>(initialDocument)
  const onDocument = useCallback((doc: LegalDocument) => setLegal(doc), [])
  const legalSource = legal && legal.name === route ? legal.source : undefined

  // After a move within the site, go to the #section in the address, or to the top of the new page.
  useEffect(() => {
    scrollToTarget()
  }, [key])

  // A legal page's text can arrive after the move, so its #section is looked for again once it is there.
  useEffect(() => {
    if (legalSource && window.location.hash) scrollToTarget()
  }, [legalSource])

  useEffect(() => {
    applyHead(pageMeta(locale, route, t, legalSource))
  }, [locale, route, t, legalSource])

  return (
    <>
      <a className="skip" href="#main">{t('nav.skip')}</a>
      <Header />
      <main id="main">
        {route === 'home' && <Home />}
        {(route === 'privacy' || route === 'terms') && <LegalPage name={route} initial={initialDocument} onDocument={onDocument} />}
        {route === 'notFound' && (
          <div className="container not-found">
            <p className="eyebrow">404</p>
            <h1>{t('notFound.title')}</h1>
            <p>{t('notFound.text')}</p>
            <Link className="button primary" href="/">{t('notFound.home')}</Link>
          </div>
        )}
      </main>
      <Footer />
    </>
  )
}
