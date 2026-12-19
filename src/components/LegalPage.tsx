import { useEffect, useState } from 'react'
import { loadDocument, type LegalDocument, type LegalName } from '../content/legal'
import { FALLBACK } from '../i18n/locales'
import { useI18n } from '../i18n/I18nProvider'
import { Markdown } from '../markdown'
import { Link } from '../router'
import { ArrowIcon } from './icons'

/** `initial` is the page's text when it is already known at first paint (it was built into the HTML). */
export function LegalPage(props: { name: LegalName; initial?: LegalDocument; onDocument: (doc: LegalDocument) => void }) {
  const { name, onDocument } = props
  const { locale, t } = useI18n()
  const [doc, setDoc] = useState<LegalDocument | null>(props.initial?.name === name ? props.initial : null)

  useEffect(() => {
    let current = true
    void loadDocument(name, locale).then((loaded) => {
      if (!current) return
      setDoc(loaded)
      onDocument(loaded)
    })
    return () => {
      current = false
    }
  }, [name, locale, onDocument])

  const ready = doc && doc.name === name
  return (
    <div className="container legal">
      <Link className="back" href="/"><ArrowIcon width={18} height={18} className="flip back-arrow" />{t('legal.back')}</Link>
      {ready ? (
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
