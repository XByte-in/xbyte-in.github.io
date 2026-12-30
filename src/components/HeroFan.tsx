import { useState, type CSSProperties } from 'react'
import { games, heroScreens } from '../data/games'
import { useI18n } from '../i18n/I18nProvider'

/** Degrees between the first and the last card. */
const SPREAD = 80

/**
 * The games' screens held like a hand of cards: spread at the top, together at the bottom. The card under the
 * pointer (or the last one tapped) comes to the top.
 *
 * What the pointer meets is a second, invisible set of cards that never moves. Without it the raised card would
 * cover its neighbours, and the pointer could not reach them.
 */
function Fan({ screens, theme }: { screens: string[]; theme: 'dark' | 'light' }) {
  const [top, setTop] = useState<number | null>(null)
  const step = screens.length > 1 ? SPREAD / (screens.length - 1) : 0
  const place = (n: number) => ({ '--angle': `${(n * step - (step * (screens.length - 1)) / 2).toFixed(2)}deg` }) as CSSProperties
  return (
    <div className={`fan only-${theme}`} onPointerLeave={(event) => event.pointerType === 'mouse' && setTop(null)}>
      {screens.map((src, n) => (
        <img key={src} className={n === top ? 'fan-card top' : 'fan-card'} style={place(n)} src={src} alt="" width={540} height={875} loading="lazy" />
      ))}
      {screens.map((src, n) => (
        <i key={src} className="fan-card fan-touch" style={place(n)} onPointerEnter={() => setTop(n)} />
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
