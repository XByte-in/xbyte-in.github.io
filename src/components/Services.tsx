import type { ReactNode } from 'react'
import { useI18n } from '../i18n/I18nProvider'
import { DevicesIcon, GamepadIcon, LanguagesIcon, ShieldIcon } from './icons'

const SERVICES: { id: string; icon: ReactNode; tone: string }[] = [
  { id: 'games', icon: <GamepadIcon />, tone: 'red' },
  { id: 'apps', icon: <DevicesIcon />, tone: 'blue' },
  { id: 'l10n', icon: <LanguagesIcon />, tone: 'green' },
  { id: 'privacy', icon: <ShieldIcon />, tone: 'yellow' },
]

/** What XByte does, as four cards: on the home page and on the page for clients. */
export function Services() {
  const { t } = useI18n()
  return (
    <div className="cards four">
      {SERVICES.map((s) => (
        <article key={s.id} className="card">
          <span className={`card-icon ${s.tone}`}>{s.icon}</span>
          <h3>{t(`services.${s.id}.title`)}</h3>
          <p>{t(`services.${s.id}.text`)}</p>
        </article>
      ))}
    </div>
  )
}
