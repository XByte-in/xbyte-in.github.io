import { LOCALES } from '../i18n/locales'
import { useI18n } from '../i18n/I18nProvider'
import { GlobeIcon } from './icons'

export function LanguageSelect({ id }: { id: string }) {
  const { locale, setLocale, t } = useI18n()
  return (
    <label className="lang" htmlFor={id}>
      <GlobeIcon width={18} height={18} />
      <span className="sr-only">{t('lang.label')}</span>
      <select id={id} value={locale} onChange={(event) => setLocale(event.target.value)}>
        {LOCALES.map((l) => (
          <option key={l.code} value={l.code} lang={l.code}>{l.nativeName}</option>
        ))}
      </select>
    </label>
  )
}
