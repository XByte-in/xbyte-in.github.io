import { useRef, useState, type CSSProperties } from 'react'
import { games, heroScreens, screenSizes } from '../data/games'
import { useI18n } from '../i18n/I18nProvider'
import { Link } from '../router'

/** Degrees between the first and the last card. */
const SPREAD = 80

/**
 * The games' screens held like a hand of cards: spread at the top, together at the bottom. The card under the
 * pointer comes to the top, and a click opens its game's section. On a touch screen the first tap brings a card to
 * the top and a second one opens the game.
 *
 * What the pointer meets is a second, invisible set of cards that never moves. Without it the raised card would
 * cover its neighbours, and the pointer could not reach them.
 */
function Fan({ screens, theme }: { screens: { id: string; src: string }[]; theme: 'dark' | 'light' }) {
  const [top, setTop] = useState<number | null>(null)
  const justRaised = useRef(false)
  const step = screens.length > 1 ? SPREAD / (screens.length - 1) : 0
  const place = (n: number) => ({ '--angle': `${(n * step - (step * (screens.length - 1)) / 2).toFixed(2)}deg` }) as CSSProperties
  return (
    <div className={`fan only-${theme}`} onPointerLeave={(event) => event.pointerType === 'mouse' && setTop(null)}>
      {screens.map(({ src }, n) => (
        <img key={src} className={n === top ? 'fan-card top' : 'fan-card'} style={place(n)} alt="" width={540} height={875} loading="lazy"
          sizes="(max-width: 860px) min(31vw, 143px), 180px" srcSet={screenSizes(src)} src={src} />
      ))}
      {screens.map(({ id, src }, n) => (
        // Not in the tab order: the same games are links and buttons just below, in the list of games.
        <Link key={src} href={`/#${id}`} tabIndex={-1} draggable={false} className="fan-card fan-touch" style={place(n)}
          onPointerEnter={(event) => {
            justRaised.current = event.pointerType !== 'mouse' && n !== top
            setTop(n)
          }}
          onClick={(event) => {
            if (justRaised.current) event.preventDefault()
            justRaised.current = false
          }} />
      ))}
    </div>
  )
}

export function HeroFan() {
  const { locale } = useI18n()
  return (
    <div className="hero-art" aria-hidden="true" dir="ltr">
      {(['dark', 'light'] as const).map((theme) => <Fan key={theme} theme={theme} screens={heroScreens(games, locale, theme)} />)}
    </div>
  )
}
