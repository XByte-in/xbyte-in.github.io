import { screenshotUrls, screenSizes, type Game } from '../data/games'
import { useI18n } from '../i18n/I18nProvider'
import { Link } from '../router'
import { GameActions, GameChips, GameModes, GameShots } from './GameParts'
import { CheckIcon, ChevronIcon } from './icons'

/**
 * One game as a section that opens and closes, closed at first. A link to its #id opens it (src/location.ts). A
 * closed game's text is still in the page for search engines, and its pictures are not downloaded until it is opened.
 */
export function GameCard({ game }: { game: Game }) {
  const { locale, t } = useI18n()
  return (
    <details className="game" id={game.id}>
      <summary className="game-head">
        <img className="game-icon" src={game.icon} alt="" width={88} height={88} loading="lazy" />
        <h3>{game.name}</h3>
        <GameChips game={game} />
        <span className="game-tagline">{t(game.taglineKey)}</span>
        {/* A look inside, shown on wide screens while the game is closed. */}
        <span className="game-peek" aria-hidden="true" dir="ltr">
          {(['dark', 'light'] as const).flatMap((theme) =>
            screenshotUrls(game, locale, theme).slice(1, 4).map((src) => (
              <img key={src} className={`only-${theme}`} alt="" width={540} height={game.screenHeight} loading="lazy"
                sizes="66px" srcSet={screenSizes(src)} src={src} />
            )),
          )}
        </span>
        <ChevronIcon className="chevron" />
      </summary>
      <div className="game-body">
        <div className="game-main">
          <p className="game-text">{t(game.descriptionKey)}</p>

          {game.modes.length > 0 && <h4>{t('games.modesTitle')}</h4>}
          {game.modes.length > 0 && <GameModes game={game} />}

          <ul className="checks">
            {game.featureKeys.map((key) => (
              <li key={key}><CheckIcon width={18} height={18} />{t(key)}</li>
            ))}
          </ul>

          <GameActions game={game}>
            <Link className="button ghost" href={`/games/${game.id}/`}>{t('games.about', { game: game.name })}</Link>
          </GameActions>
        </div>

        {/* The strip runs in the same order in every language, so the screens line up with the dark banner's layout. */}
        <div className="game-media" dir="ltr">
          {(['dark', 'light'] as const).map((theme) => (
            <img key={theme} className={`game-feature only-${theme}`} src={game.feature[theme]} alt="" width={1024} height={500} loading="lazy" />
          ))}
          <GameShots game={game} />
        </div>
      </div>
    </details>
  )
}
