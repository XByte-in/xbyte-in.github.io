import { useCallback, useEffect, useState } from 'react'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Home } from './components/Home'
import { LegalPage } from './components/LegalPage'
import { company } from './config'
import { useI18n } from './i18n/I18nProvider'
import { Link, scrollToTarget, useLocation } from './router'

export function App() {
  const { t } = useI18n()
  const { route, key } = useLocation()
  const [legalTitle, setLegalTitle] = useState<string | null>(null)
  const onTitle = useCallback((title: string | null) => setLegalTitle(title), [])

  // After a move within the site, go to the #section in the address, or to the top of the new page.
  useEffect(() => {
    scrollToTarget()
  }, [key])

  useEffect(() => {
    const legal = route === 'privacy' || route === 'terms'
    document.title =
      route === 'home' ? t('meta.title')
      : route === 'notFound' ? `${t('notFound.title')} – ${company.name}`
      : legal && legalTitle ? `${legalTitle} – ${company.name}`
      : company.name
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'))
  }, [route, legalTitle, t])

  return (
    <>
      <a className="skip" href="#main">{t('nav.skip')}</a>
      <Header />
      <main id="main">
        {route === 'home' && <Home />}
        {(route === 'privacy' || route === 'terms') && <LegalPage name={route} onTitle={onTitle} />}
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
