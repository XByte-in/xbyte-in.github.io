import { games, type Game } from '../data/games'
import { guides } from '../data/guides'
import { FALLBACK } from '../i18n/locales'
import { useI18n } from '../i18n/I18nProvider'
import { Markdown } from '../markdown'
import { Link } from '../router'
import { GuideLinks } from './GuideLinks'
import { ArrowIcon } from './icons'
import { GameActions, GameChips, GameModes, GameShots } from './GameParts'
import { useDocument, type DocumentProps } from './useDocument'

/** A game's own page, /games/<id>/: what the home page says about it, and its full description. */
export function GamePage({ game, ...props }: DocumentProps & { game: Game }) {
  const { t } = useI18n()
  const doc = useDocument(props)
  const others = games.filter((other) => other.id !== game.id)
  // The title is for search results; the page's own heading is the game's name.
  const [intro, ...sections] = (doc?.source ?? '').replace(/^# .*\n+/, '').split(/\n(?=## )/)
  const own = { lang: doc?.locale, dir: doc?.locale === FALLBACK ? 'ltr' : undefined } as const
  return (
    <div className="container game-page">
      <Link className="back" href="/#games"><ArrowIcon width={18} height={18} className="flip back-arrow" />{t('games.title')}</Link>
      <header className="game-intro">
        <div>
          <div className="game-name">
            <img className="game-icon" src={game.icon} alt="" width={88} height={88} />
            <div>
              <h1>{game.name}</h1>
              <GameChips game={game} />
            </div>
          </div>
          <p className="game-lead">{t(game.taglineKey)}</p>
          {doc ? <div className="game-text" {...own}><Markdown source={intro} /></div> : <p className="game-text" aria-live="polite">{t('legal.loading')}</p>}
          <GameActions game={game} />
        </div>
        <div className="game-banner">
          {(['dark', 'light'] as const).map((theme) => (
            <img key={theme} className={`only-${theme}`} src={game.feature[theme]} alt="" width={1024} height={500} loading="lazy" />
          ))}
        </div>
      </header>

      <div className="game-media" dir="ltr"><GameShots game={game} /></div>

      {game.modes.length > 0 && (
        <section>
          <h2>{t('games.modesTitle')}</h2>
          <GameModes game={game} />
        </section>
      )}

      {doc && (
        <div className="game-sections" {...own}>
          {sections.map((section) => <section key={section}><Markdown source={section} /></section>)}
        </div>
      )}

      <section>
        <h2>{t('faq.title')}</h2>
        <div className="faq">
          {game.faq.map((name) => (
            <div key={name}>
              <h3>{t(`faq.${name}.q`, { game: game.name })}</h3>
              <p>{t(`faq.${name}.a`)}</p>
            </div>
          ))}
        </div>
      </section>

      <GuideLinks title={t('guides.title')} guides={guides.filter((guide) => guide.games.includes(game.id))} />

      {others.length > 0 && (
        <section>
          <h2>{t('games.title')}</h2>
          <ul className="game-others">
            {others.map((other) => (
              <li key={other.id}>
                <Link href={`/games/${other.id}/`}>
                  <img className="game-icon" src={other.icon} alt="" width={88} height={88} loading="lazy" />
                  <span><strong>{other.name}</strong>{t(other.taglineKey)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
