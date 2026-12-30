import { useEffect, useState } from 'react'
import { loadDocument, type DocumentRoute, type PageDocument } from '../content/documents'
import { useI18n } from '../i18n/I18nProvider'

export interface DocumentProps {
  route: DocumentRoute
  /** The page's text when it is already known at first paint (it was built into the HTML). */
  initial?: PageDocument
  onDocument: (doc: PageDocument) => void
}

/** The page's text in the visitor's language, or null until it has loaded. */
export function useDocument({ route, initial, onDocument }: DocumentProps): PageDocument | null {
  const { locale } = useI18n()
  const [doc, setDoc] = useState<PageDocument | null>(initial?.route === route ? initial : null)

  useEffect(() => {
    let current = true
    void loadDocument(route, locale).then((loaded) => {
      if (!current) return
      setDoc(loaded)
      onDocument(loaded)
    })
    return () => {
      current = false
    }
  }, [route, locale, onDocument])

  return doc?.route === route ? doc : null
}
