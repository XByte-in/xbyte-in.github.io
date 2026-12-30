import { FALLBACK } from '../i18n/locales'
import { useI18n } from '../i18n/I18nProvider'
import { Markdown } from '../markdown'
import { Link } from '../router'
import { ArrowIcon } from './icons'
import { useDocument, type DocumentProps } from './useDocument'

export function LegalPage(props: DocumentProps) {
  const { t } = useI18n()
  const doc = useDocument(props)
  return (
    <div className="container legal">
      <Link className="back" href="/"><ArrowIcon width={18} height={18} className="flip back-arrow" />{t('legal.back')}</Link>
      {doc ? (
        // An English page shown to a reader of another language keeps its own direction and language tag.
        <article lang={doc.locale} dir={doc.locale === FALLBACK ? 'ltr' : undefined}>
          {doc.locale !== FALLBACK && <p className="note">{t('legal.translationNote')}</p>}
          <Markdown source={doc.source} />
        </article>
      ) : (
        <p className="meta" aria-live="polite">{t('legal.loading')}</p>
      )}
    </div>
  )
}
