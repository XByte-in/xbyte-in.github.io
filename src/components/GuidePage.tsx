import { games } from '../data/games'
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
  // Back to the game the guide is about, or to the list of games when it is about more than one.
  const [game, another] = games.filter((g) => guide.games.includes(g.id))
  const back = game && !another ? { href: `/games/${game.id}/`, text: game.name } : { href: '/#games', text: t('games.title') }
  return (
    <div className="container legal guide">
      <Link className="back" href={back.href}><ArrowIcon width={18} height={18} className="flip back-arrow" />{back.text}</Link>
      {doc ? <article><Markdown source={doc.source} /></article> : <p className="meta" aria-live="polite">{t('legal.loading')}</p>}
      <GuideLinks title={t('guides.more')} guides={guides.filter((other) => other.id !== guide.id)} />
    </div>
  )
}
