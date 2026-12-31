import { showContact } from '../config'
import { games } from '../data/games'
import { useI18n } from '../i18n/I18nProvider'
import { Link } from '../router'
import { ContactButton } from './ContactButton'
import { ArrowIcon } from './icons'
import { Services } from './Services'

/** The page for clients, /work-with-us/: what XByte can build, how a project runs, examples, and how to get in touch. */
export function WorkPage() {
  const { t } = useI18n()
  return (
    <div className="container game-page work-page">
      <Link className="back" href="/"><ArrowIcon width={18} height={18} className="flip back-arrow" />{t('legal.back')}</Link>
      <header>
        <p className="eyebrow">{t('work.nav')}</p>
        <h1>{t('work.title')}</h1>
        <p className="lead">{t('work.description')}</p>
        {showContact && <ContactButton />}
      </header>

      <section>
        <h2>{t('work.build')}</h2>
        <Services />
      </section>

      <section>
        <h2>{t('work.how')}</h2>
        <ol className="principles">
          {[1, 2, 3, 4].map((n) => (
            <li key={n}>
              <span className="number" aria-hidden="true">{String(n).padStart(2, '0')}</span>
              <h3>{t(`work.step${n}.title`)}</h3>
              <p>{t(`work.step${n}.text`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2>{t('work.examples')}</h2>
        <ul className="game-others">
          {games.map((game) => (
            <li key={game.id}>
              <Link href={`/games/${game.id}/`}>
                <img className="game-icon" src={game.icon} alt="" width={88} height={88} loading="lazy" />
                <span><strong>{game.name}</strong>{t(game.taglineKey)}</span>
              </Link>
            </li>
          ))}
          <li>
            <Link href="/">
              <img className="game-icon only-light" src="/images/logo-176.webp" alt="" width={88} height={88} loading="lazy" />
              <img className="game-icon only-dark" src="/images/logo-dark-176.webp" alt="" width={88} height={88} loading="lazy" />
              <span><strong>{t('work.site.title')}</strong>{t('work.site.text')}</span>
            </Link>
          </li>
        </ul>
      </section>

      {showContact && (
        <section className="work-contact">
          <h2>{t('contact.title')}</h2>
          <p>{t('contact.text')}</p>
          <ContactButton />
        </section>
      )}
    </div>
  )
}
