import { screenshotUrls, type Game } from '../data/games'
import { useI18n } from '../i18n/I18nProvider'
import { Link } from '../router'
import { CheckIcon, ChevronIcon, PlayIcon } from './icons'

/**
 * One game as a section that opens and closes, closed at first. A link to its #id opens it (src/location.ts). A closed game's text
 * is still in the page for search engines, and its pictures are not downloaded until it is opened.
 */
export function GameCard({ game }: { game: Game }) {
  const { locale, t } = useI18n()
  return (
    <details className="game" id={game.id}>
      <summary className="game-head">
        <img className="game-icon" src={game.icon} alt="" width={88} height={88} loading="lazy" />
        <h3>{game.name}</h3>
        <span className="chips">
          <span>{t('games.platform')}</span>
          <span>{t(game.genreKey)}</span>
          <span>{t('games.free')}</span>
        </span>
        <span className="game-tagline">{t(game.taglineKey)}</span>
        {/* A look inside, shown on wide screens while the game is closed. */}
        <span className="game-peek" aria-hidden="true" dir="ltr">
          {(['dark', 'light'] as const).flatMap((theme) =>
            screenshotUrls(game, locale, theme).slice(1, 4).map((src) => (
              <img key={src} className={`only-${theme}`} src={src} alt="" width={540} height={game.screenHeight} loading="lazy" />
            )),
          )}
        </span>
        <ChevronIcon className="chevron" />
      </summary>
      <div className="game-body">
        <div className="game-main">
          <p className="game-text">{t(game.descriptionKey)}</p>

          <h4>{t('games.modesTitle')}</h4>
          <dl className="modes">
            {game.modes.map((mode) => (
              <div key={mode.textKey}>
                <dt><i style={{ background: mode.color }} aria-hidden="true" /><bdi>{mode.nameKey ? t(mode.nameKey) : mode.name}</bdi></dt>
                <dd>{t(mode.textKey)}</dd>
              </div>
            ))}
          </dl>

          <ul className="checks">
            {game.featureKeys.map((key) => (
              <li key={key}><CheckIcon width={18} height={18} />{t(key)}</li>
            ))}
          </ul>

          <div className="game-actions">
            {game.published ? (
              <a className="button primary" href={game.playUrl} target="_blank" rel="noopener noreferrer">
                <PlayIcon width={18} height={18} />{t('games.getOnPlay')}
              </a>
            ) : (
              <span className="button soon"><PlayIcon width={18} height={18} />{t('games.comingSoon')}</span>
            )}
            <span className="game-links">
              <Link href={`/privacy/#${game.id}`}>{t('games.privacy')}</Link>
              <Link href={`/terms/#${game.id}`}>{t('games.terms')}</Link>
            </span>
          </div>
        </div>

        {/* The strip runs in the same order in every language, so the screens line up with the dark banner's layout. */}
        <div className="game-media" dir="ltr">
          {(['dark', 'light'] as const).map((theme) => (
            <img key={theme} className={`game-feature only-${theme}`} src={game.feature[theme]} alt="" width={1024} height={500} loading="lazy" />
          ))}
          <div className="shots" role="group" aria-label={t('games.screenshots')} tabIndex={0}>
            {/* Both sets are in the page and the stylesheet shows the one for the current theme; a hidden lazy
                image is never downloaded. */}
            {(['dark', 'light'] as const).flatMap((theme) =>
              screenshotUrls(game, locale, theme).map((src, index) => (
                <img key={src} className={`only-${theme}`} src={src} width={540} height={game.screenHeight} loading="lazy"
                  alt={t('games.screenshotAlt', { game: game.name, n: index + 1 })} />
              )),
            )}
          </div>
        </div>
      </div>
    </details>
  )
}
