import { useEffect, useRef } from 'react'
import { setConsent, useConsentPrompt } from '../analytics'
import { useI18n } from '../i18n/I18nProvider'
import { Link } from '../router'

/** Asks whether the visit may be counted. The two answers look the same on purpose: neither is nudged. */
export function ConsentBanner() {
  const { t } = useI18n()
  const prompt = useConsentPrompt()
  const banner = useRef<HTMLElement>(null)

  // Opened with the footer's button: a keyboard or screen reader continues in the banner.
  useEffect(() => {
    if (prompt === 'reopened') banner.current?.focus()
  }, [prompt])

  if (!prompt) return null
  return (
    <section className="consent" aria-label={t('consent.settings')} ref={banner} tabIndex={-1}>
      <div className="container consent-row">
        <p>
          {t('consent.text')} <Link href="/privacy/">{t('footer.privacy')}</Link>
        </p>
        <div className="consent-actions">
          <button type="button" className="button ghost" onClick={() => setConsent('denied')}>{t('consent.decline')}</button>
          <button type="button" className="button ghost" onClick={() => setConsent('granted')}>{t('consent.accept')}</button>
        </div>
      </div>
    </section>
  )
}
