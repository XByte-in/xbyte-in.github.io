import { FALLBACK } from '../i18n/locales'

export type LegalName = 'privacy' | 'terms'
export interface LegalDocument {
  name: LegalName
  /** The language the text is actually in: English when the asked-for language has no page. */
  locale: string
  source: string
}

const documents = import.meta.glob<string>('./legal/*/*.md', { query: '?raw', import: 'default' })

/** Loads a legal page in the given language; a language without one gets the English page. */
export async function loadDocument(name: LegalName, locale: string): Promise<LegalDocument> {
  const own = documents[`./legal/${locale}/${name}.md`]
  if (own) {
    try {
      return { name, locale, source: await own() }
    } catch {
      /* fall through to English */
    }
  }
  return { name, locale: FALLBACK, source: await documents[`./legal/${FALLBACK}/${name}.md`]() }
}
