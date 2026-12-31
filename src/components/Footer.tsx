import { reopenConsent } from '../analytics'
import { company, contact, showEmail } from '../config'
import { useI18n } from '../i18n/I18nProvider'
import { Link } from '../router'
import { SECTIONS } from './Header'
import { LanguageSelect } from './LanguageSelect'

export function Footer() {
  const { t } = useI18n()
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-about">
          <Link href="/" className="brand" aria-label={t('nav.home')}>
            <img className="only-light" src="/images/logo-108.webp" alt="" width={36} height={36} loading="lazy" />
          <img className="only-dark" src="/images/logo-dark-108.webp" alt="" width={36} height={36} loading="lazy" />
            <span>{company.name}</span>
          </Link>
          <p>{t('footer.tagline')}</p>
          <LanguageSelect id="lang-footer" />
        </div>
        <nav aria-label={t('footer.company')}>
          <h2>{t('footer.company')}</h2>
          {SECTIONS.map((s) => <Link key={s.id} href={`/#${s.id}`}>{t(s.key)}</Link>)}
          <Link href="/work-with-us/">{t('work.nav')}</Link>
        </nav>
        <nav aria-label={t('footer.legal')}>
          <h2>{t('footer.legal')}</h2>
          <Link href="/privacy/">{t('footer.privacy')}</Link>
          <Link href="/terms/">{t('footer.terms')}</Link>
          <button type="button" onClick={reopenConsent}>{t('consent.settings')}</button>
          {showEmail && <a href={`mailto:${contact.email}`}>{contact.email}</a>}
        </nav>
      </div>
      <div className="container footer-bottom">
        <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
        <p>{t('footer.trademark')}</p>
      </div>
    </footer>
  )
}
