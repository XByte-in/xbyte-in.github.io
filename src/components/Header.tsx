import { useEffect, useState } from 'react'
import { company, showContact } from '../config'
import { useI18n } from '../i18n/I18nProvider'
import { Link } from '../router'
import { CloseIcon, MenuIcon } from './icons'
import { LanguageSelect } from './LanguageSelect'
import { ThemeToggle } from './ThemeToggle'

export const SECTIONS = [
  { id: 'games', key: 'nav.games' },
  { id: 'services', key: 'nav.services' },
  { id: 'approach', key: 'nav.approach' },
  ...(showContact ? [{ id: 'contact', key: 'nav.contact' }] : []),
]

export function Header() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="header">
      <div className="brand-stripe" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="container header-row">
        <Link href="/" className="brand" aria-label={t('nav.home')} onClick={() => setOpen(false)}>
          <img className="only-light" src="/images/logo-108.webp" alt="" width={36} height={36} loading="lazy" />
          <img className="only-dark" src="/images/logo-dark-108.webp" alt="" width={36} height={36} loading="lazy" />
          <span>{company.name}</span>
        </Link>
        <nav id="site-nav" className={open ? 'nav open' : 'nav'} aria-label={t('nav.menu')}>
          {SECTIONS.map((s) => (
            <Link key={s.id} href={`/#${s.id}`} onClick={() => setOpen(false)}>{t(s.key)}</Link>
          ))}
          <Link href="/work-with-us/" onClick={() => setOpen(false)}>{t('work.nav')}</Link>
        </nav>
        <div className="header-tools">
          <LanguageSelect id="lang-header" />
          <ThemeToggle />
          <button type="button" className="menu-button" aria-expanded={open} aria-controls="site-nav"
            aria-label={t('nav.menu')} onClick={() => setOpen(!open)}>
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
    </header>
  )
}
