import { useCallback, useEffect, useState } from 'react'
import { ConsentBanner } from './components/ConsentBanner'
import { Footer } from './components/Footer'
import { GamePage } from './components/GamePage'
import { GuidePage } from './components/GuidePage'
import { Header } from './components/Header'
import { Home } from './components/Home'
import { LegalPage } from './components/LegalPage'
import type { PageDocument } from './content/documents'
import { WorkPage } from './components/WorkPage'
import { games } from './data/games'
import { guides } from './data/guides'
import { useI18n } from './i18n/I18nProvider'
import { scrollToTarget, useLocation } from './location'
import { Link } from './router'
import { applyHead, pageMeta } from './seo'

export function App({ initialDocument }: { initialDocument?: PageDocument }) {
  const { locale, t } = useI18n()
  const { route, key } = useLocation()
  const [doc, setDoc] = useState<PageDocument | undefined>(initialDocument)
  const onDocument = useCallback((loaded: PageDocument) => setDoc(loaded), [])
  const source = doc && doc.route === route ? doc.source : undefined
  const game = games.find((g) => route === `games/${g.id}`)
  const guide = guides.find((g) => route === `guides/${g.id}`)

  // After a move within the site, go to the #section in the address, or to the top of the new page.
  useEffect(() => {
    scrollToTarget()
  }, [key])

  // A legal page's text can arrive after the move, so its #section is looked for again once it is there.
  useEffect(() => {
    if (source && window.location.hash) scrollToTarget()
  }, [source])

  useEffect(() => {
    applyHead(pageMeta(locale, route, t, source))
  }, [locale, route, t, source])

  return (
    <>
      <a className="skip" href="#main">{t('nav.skip')}</a>
      <Header />
      <main id="main">
        {route === 'home' && <Home />}
        {route === 'work-with-us' && <WorkPage />}
        {(route === 'privacy' || route === 'terms') && <LegalPage route={route} initial={initialDocument} onDocument={onDocument} />}
        {game && <GamePage key={game.id} game={game} route={`games/${game.id}`} initial={initialDocument} onDocument={onDocument} />}
        {guide && <GuidePage key={guide.id} guide={guide} route={`guides/${guide.id}`} initial={initialDocument} onDocument={onDocument} />}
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
      <ConsentBanner />
    </>
  )
}
