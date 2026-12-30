import { GUIDE_LOCALE, type Guide } from '../data/guides'
import { useI18n } from '../i18n/I18nProvider'
import { Link } from '../router'

/** Links to guides, on the pages in the language the guides are in; nothing on the others. */
export function GuideLinks({ guides, title }: { guides: Guide[]; title: string }) {
  const { locale } = useI18n()
  if (locale !== GUIDE_LOCALE || !guides.length) return null
  return (
    <section className="guides">
      <h2>{title}</h2>
      <ul>
        {guides.map((guide) => (
          <li key={guide.id}>
            <Link href={`/guides/${guide.id}/`}><strong>{guide.title}</strong>{guide.summary}</Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
