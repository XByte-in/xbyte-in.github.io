import type { ReactNode } from 'react'
import { screenshotUrls, screenSizes, type Game } from '../data/games'
import { useI18n } from '../i18n/I18nProvider'
import { Link } from '../router'
import { PlayIcon } from './icons'

/* What a game's section on the home page and its own page both show. */

export function GameChips({ game }: { game: Game }) {
  const { t } = useI18n()
  return (
    <span className="chips">
      <span>{t('games.platform')}</span>
      <span>{t(game.genreKey)}</span>
      <span>{t('games.free')}</span>
    </span>
  )
}

export function GameModes({ game }: { game: Game }) {
  const { t } = useI18n()
  return (
    <dl className="modes">
      {game.modes.map((mode) => (
        <div key={mode.textKey}>
          <dt><i style={{ background: mode.color }} aria-hidden="true" /><bdi>{mode.nameKey ? t(mode.nameKey) : mode.name}</bdi></dt>
          <dd>{t(mode.textKey)}</dd>
        </div>
      ))}
    </dl>
  )
}

/** The store button, then `children`, then the links to the game's part of the legal pages. */
export function GameActions({ game, children }: { game: Game; children?: ReactNode }) {
  const { t } = useI18n()
  return (
    <div className="game-actions">
      {game.published ? (
        <a className="button primary" href={game.playUrl} target="_blank" rel="noopener noreferrer">
          <PlayIcon width={18} height={18} />{t('games.getOnPlay')}
        </a>
      ) : (
        <span className="button soon"><PlayIcon width={18} height={18} />{t('games.comingSoon')}</span>
      )}
      {children}
      <span className="game-links">
        <Link href={`/privacy/#${game.id}`}>{t('games.privacy')}</Link>
        <Link href={`/terms/#${game.id}`}>{t('games.terms')}</Link>
      </span>
    </div>
  )
}

/** The strip of screenshots. Its container is left-to-right in every language, so the screens keep their order. */
export function GameShots({ game }: { game: Game }) {
  const { locale, t } = useI18n()
  return (
    <div className="shots" role="group" aria-label={t('games.screenshots')} tabIndex={0}>
      {/* Both sets are in the page and the stylesheet shows the one for the current theme; a hidden lazy
          image is never downloaded. */}
      {(['dark', 'light'] as const).flatMap((theme) =>
        screenshotUrls(game, locale, theme).map((src, index) => (
          <img key={src} className={`only-${theme}`} width={540} height={game.screenHeight} loading="lazy"
            sizes="(max-width: 940px) clamp(150px, 42vw, 200px), clamp(170px, 20vw, 230px)" srcSet={screenSizes(src)} src={src}
            alt={`${game.name}: ${t(`shot.${game.id}.${game.screenshots[theme][index]}`)}`} />
        )),
      )}
    </div>
  )
}
