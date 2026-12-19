import { useEffect, useState } from 'react'
import { FALLBACK } from '../i18n/locales'
import { useI18n } from '../i18n/I18nProvider'
import { firstHeading, Markdown } from '../markdown'
import { Link } from '../router'
import { ArrowIcon } from './icons'

const documents = import.meta.glob<string>('../content/legal/*/*.md', { query: '?raw', import: 'default' })

/** Loads a legal page in the given language; a language without one gets the English page. */
async function loadDocument(name: string, locale: string): Promise<{ source: string; locale: string }> {
  const own = documents[`../content/legal/${locale}/${name}.md`]
  if (own) {
    try {
      return { source: await own(), locale }
    } catch {
      /* fall through to English */
    }
  }
  return { source: await documents[`../content/legal/${FALLBACK}/${name}.md`](), locale: FALLBACK }
}

export function LegalPage({ name, onTitle }: { name: 'privacy' | 'terms'; onTitle: (title: string | null) => void }) {
  const { locale, t } = useI18n()
  const [doc, setDoc] = useState<{ source: string; locale: string; name: string } | null>(null)

  useEffect(() => {
    let current = true
    void loadDocument(name, locale).then((loaded) => {
      if (!current) return
      setDoc({ ...loaded, name })
      onTitle(firstHeading(loaded.source))
    })
    return () => {
      current = false
    }
  }, [name, locale, onTitle])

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
