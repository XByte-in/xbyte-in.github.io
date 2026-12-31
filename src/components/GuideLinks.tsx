import type { Guide } from '../data/guides'
import { useI18n } from '../i18n/I18nProvider'
import { Link } from '../router'

/** Links to guides, with what each one is about. */
export function GuideLinks({ guides, title }: { guides: Guide[]; title: string }) {
  const { t } = useI18n()
  if (!guides.length) return null
  return (
    <section className="guides">
      <h2>{title}</h2>
      <ul>
        {guides.map((guide) => (
          <li key={guide.id}>
            <Link href={`/guides/${guide.id}/`}><strong>{t(`guide.${guide.id}.title`)}</strong>{t(`guide.${guide.id}.summary`)}</Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
