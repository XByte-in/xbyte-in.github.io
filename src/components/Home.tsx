import type { ReactNode } from 'react'
import { company } from '../config'
import { mailtoLink, openWebComposeIfNothingOpens } from '../email'
import { games, screenshotUrls } from '../data/games'
import { useI18n } from '../i18n/I18nProvider'
import { Link } from '../router'
import { GameCard } from './GameCard'
import { ArrowIcon, DevicesIcon, GamepadIcon, GithubIcon, LanguagesIcon, LinkedinIcon, MailIcon, ShieldIcon } from './icons'

function SectionHead({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      <p>{subtitle}</p>
    </div>
  )
}

const SERVICES: { id: string; icon: ReactNode; tone: string }[] = [
  { id: 'games', icon: <GamepadIcon />, tone: 'red' },
  { id: 'apps', icon: <DevicesIcon />, tone: 'blue' },
  { id: 'l10n', icon: <LanguagesIcon />, tone: 'green' },
  { id: 'privacy', icon: <ShieldIcon />, tone: 'yellow' },
]

const PRINCIPLES = ['simple', 'respect', 'everyone']

export function Home() {
  const { locale, t } = useI18n()
  const lead = games[0]
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">{t('hero.eyebrow')}</p>
            <h1>{t('hero.title')}</h1>
            <p className="lead">{t('hero.subtitle')}</p>
            <div className="hero-actions">
              <Link className="button primary" href="/#games">{t('hero.ctaGames')}<ArrowIcon width={18} height={18} className="flip" /></Link>
              <Link className="button ghost" href="/#contact">{t('hero.ctaContact')}</Link>
            </div>
            <dl className="facts">
              {[1, 2, 3].map((n) => (
                <div key={n}>
                  <dt>{t(`hero.fact${n}.label`)}</dt>
                  <dd>{t(`hero.fact${n}.value`)}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="hero-art" aria-hidden="true">
            {(['back', 'front'] as const).map((place, n) => (
              <div key={place} className={`phone ${place}`}>
                {(['dark', 'light'] as const).map((theme) => (
                  <img key={theme} className={`only-${theme}`} src={screenshotUrls(lead, locale, theme)[n + 1]} alt="" width={540} height={875} loading="lazy" />
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="games" className="section">
        <div className="container">
          <SectionHead title={t('games.title')} subtitle={t('games.subtitle')} />
          {games.map((game) => <GameCard key={game.id} game={game} />)}
          <div className="more">
            <div className="more-dots" aria-hidden="true"><i /><i /><i /><i /></div>
            <div>
              <h3>{t('games.more.title')}</h3>
              <p>{t('games.more.text')}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="section tinted">
        <div className="container">
          <SectionHead title={t('services.title')} subtitle={t('services.subtitle')} />
          <div className="cards four">
            {SERVICES.map((s) => (
              <article key={s.id} className="card">
                <span className={`card-icon ${s.tone}`}>{s.icon}</span>
                <h3>{t(`services.${s.id}.title`)}</h3>
                <p>{t(`services.${s.id}.text`)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="approach" className="section">
        <div className="container">
          <SectionHead title={t('approach.title')} subtitle={t('approach.subtitle')} />
          <ol className="principles">
            {PRINCIPLES.map((id, index) => (
              <li key={id}>
                <span className="number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <h3>{t(`approach.${id}.title`)}</h3>
                <p>{t(`approach.${id}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="contact" className="section tinted">
        <div className="container contact">
          <div className="contact-copy">
            <h2>{t('contact.title')}</h2>
            <p>{t('contact.text')}</p>
            <a className="button primary" href={mailtoLink(company.email)} onClick={() => openWebComposeIfNothingOpens(company.email)}>
              <MailIcon width={18} height={18} />{t('contact.emailButton')}
            </a>
          </div>
          <ul className="contact-list">
            <li>
              <span className="card-icon blue"><MailIcon /></span>
              <div>
                <h3>{t('contact.emailLabel')}</h3>
                <a href={`mailto:${company.email}`} dir="ltr">{company.email}</a>
              </div>
            </li>
            <li>
              <span className="card-icon red"><GamepadIcon /></span>
              <div>
                <h3>{t('contact.supportTitle')}</h3>
                <p>{t('contact.supportText')}</p>
              </div>
            </li>
            <li>
              <span className="card-icon green"><GithubIcon /></span>
              <div>
                <h3>{t('contact.githubLabel')}</h3>
                <a href={company.github} target="_blank" rel="noopener noreferrer" dir="ltr">{company.github.replace('https://', '')}</a>
              </div>
            </li>
            <li>
              <span className="card-icon yellow"><LinkedinIcon /></span>
              <div>
                <h3>{t('contact.linkedinLabel')}</h3>
                <a href={company.linkedin} target="_blank" rel="noopener noreferrer" dir="ltr">{company.linkedin.replace('https://www.', '').replace(/\/$/, '')}</a>
              </div>
            </li>
          </ul>
        </div>
      </section>
    </>
  )
}
