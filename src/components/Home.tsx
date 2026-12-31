import { contact, showContact, showEmail } from '../config'
import { games } from '../data/games'
import { guides } from '../data/guides'
import { useI18n } from '../i18n/I18nProvider'
import { Link } from '../router'
import { ContactButton } from './ContactButton'
import { GameCard } from './GameCard'
import { GuideLinks } from './GuideLinks'
import { HeroFan } from './HeroFan'
import { ArrowIcon, GamepadIcon, LinkedinIcon, MailIcon } from './icons'
import { Services } from './Services'

function SectionHead({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      <p>{subtitle}</p>
    </div>
  )
}

const PRINCIPLES = ['simple', 'respect', 'everyone']

export function Home() {
  const { t } = useI18n()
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
              {showContact && <Link className="button ghost" href="/#contact">{t('hero.ctaContact')}</Link>}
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
          <HeroFan />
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
          <GuideLinks title={t('guides.title')} guides={guides} />
        </div>
      </section>

      <section id="services" className="section tinted">
        <div className="container">
          <SectionHead title={t('services.title')} subtitle={t('services.subtitle')} />
          <Services />
          <Link className="button primary services-more" href="/work-with-us/">{t('work.nav')}<ArrowIcon width={18} height={18} className="flip" /></Link>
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

      {showContact && <Contact />}
    </>
  )
}

function Contact() {
  const { t } = useI18n()
  return (
    <section id="contact" className="section tinted">
      <div className="container contact">
        <div className="contact-copy">
          <h2>{t('contact.title')}</h2>
          <p>{t('contact.text')}</p>
          <ContactButton />
        </div>
        <ul className="contact-list">
          {showEmail && (
            <li>
              <span className="card-icon blue"><MailIcon /></span>
              <div>
                <h3>{t('contact.emailLabel')}</h3>
                <a href={`mailto:${contact.email}`} dir="ltr">{contact.email}</a>
              </div>
            </li>
          )}
          <li>
            <span className="card-icon red"><GamepadIcon /></span>
            <div>
              <h3>{t('contact.supportTitle')}</h3>
              <p>{t('contact.supportText')}</p>
            </div>
          </li>
          <li>
            <span className="card-icon yellow"><LinkedinIcon /></span>
            <div>
              <h3>{t('contact.linkedinLabel')}</h3>
              <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" dir="ltr">{contact.linkedin.replace('https://www.', '').replace(/\/$/, '')}</a>
            </div>
          </li>
        </ul>
      </div>
    </section>
  )
}
