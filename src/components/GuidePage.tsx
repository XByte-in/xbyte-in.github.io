import { guides, type Guide } from '../data/guides'
import { useI18n } from '../i18n/I18nProvider'
import { Markdown } from '../markdown'
import { Link } from '../router'
import { GuideLinks } from './GuideLinks'
import { ArrowIcon } from './icons'
import { useDocument, type DocumentProps } from './useDocument'

/** One guide, /guides/<id>/, and links to the others. */
export function GuidePage({ guide, ...props }: DocumentProps & { guide: Guide }) {
  const { t } = useI18n()
  const doc = useDocument(props)
  return (
    <div className="container legal guide">
      <Link className="back" href="/"><ArrowIcon width={18} height={18} className="flip back-arrow" />{t('legal.back')}</Link>
      {doc ? <article><Markdown source={doc.source} /></article> : <p className="meta" aria-live="polite">{t('legal.loading')}</p>}
      <GuideLinks title="More guides" guides={guides.filter((other) => other.id !== guide.id)} />
    </div>
  )
}
