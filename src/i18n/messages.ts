import en from '../locales/en.json'
import { FALLBACK } from './locales'

export type Messages = Record<string, string>

const english: Messages = en
const loaders = import.meta.glob<{ default: Messages }>('../locales/*.json')

/** Loads a language's texts. English is always bundled, and is what an unknown or failed language gets. */
export async function loadMessages(locale: string): Promise<Messages> {
  if (locale === FALLBACK) return english
  const loader = loaders[`../locales/${locale}.json`]
  if (!loader) return english
  try {
    return (await loader()).default
  } catch {
    return english
  }
}

/** Looks a key up in the given language, then in English, then returns the key itself. */
export function translate(messages: Messages, key: string, vars?: Record<string, string | number>): string {
  let text = messages[key] ?? english[key] ?? key
  if (vars) for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value))
  return text
}
