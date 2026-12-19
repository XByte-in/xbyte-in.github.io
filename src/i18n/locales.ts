/**
 * Supported languages and the rules for picking one from the browser's language list. The list and the
 * matching rules mirror the Block Unblock game (Languages.cs), so the site and the game agree.
 */
export interface LocaleInfo {
  code: string
  /** The language's name in its own language. */
  nativeName: string
  dir: 'ltr' | 'rtl'
}

export const FALLBACK = 'en'

export const LOCALES: LocaleInfo[] = [
  { code: 'en', nativeName: 'English', dir: 'ltr' },
  { code: 'es', nativeName: 'Español', dir: 'ltr' },
  { code: 'fr', nativeName: 'Français', dir: 'ltr' },
  { code: 'de', nativeName: 'Deutsch', dir: 'ltr' },
  { code: 'pt', nativeName: 'Português', dir: 'ltr' },
  { code: 'it', nativeName: 'Italiano', dir: 'ltr' },
  { code: 'ru', nativeName: 'Русский', dir: 'ltr' },
  { code: 'tr', nativeName: 'Türkçe', dir: 'ltr' },
  { code: 'id', nativeName: 'Bahasa Indonesia', dir: 'ltr' },
  { code: 'vi', nativeName: 'Tiếng Việt', dir: 'ltr' },
  { code: 'pl', nativeName: 'Polski', dir: 'ltr' },
  { code: 'nl', nativeName: 'Nederlands', dir: 'ltr' },
  { code: 'ja', nativeName: '日本語', dir: 'ltr' },
  { code: 'ko', nativeName: '한국어', dir: 'ltr' },
  { code: 'zh-Hans', nativeName: '简体中文', dir: 'ltr' },
  { code: 'zh-Hant', nativeName: '繁體中文', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', dir: 'rtl' },
  { code: 'th', nativeName: 'ไทย', dir: 'ltr' },
]

export function isSupported(code: string | null | undefined): code is string {
  return !!code && LOCALES.some((l) => l.code === code)
}

export function localeInfo(code: string): LocaleInfo {
  return LOCALES.find((l) => l.code === code) ?? LOCALES[0]
}

/** Maps a BCP-47 tag ("de-AT", "pt_BR", "zh-Hant-TW", "in") to a supported code, or null. */
export function matchTag(tag: string | null | undefined): string | null {
  if (!tag || !tag.trim()) return null
  const parts = tag.trim().replace(/_/g, '-').toLowerCase().split('-')
  let lang = parts[0]
  if (lang === 'in') lang = 'id' // legacy code for Indonesian
  if (lang === 'zh') {
    for (const part of parts.slice(1)) {
      if (['hant', 'tw', 'hk', 'mo'].includes(part)) return 'zh-Hant'
      if (['hans', 'cn', 'sg'].includes(part)) return 'zh-Hans'
    }
    return 'zh-Hans'
  }
  return LOCALES.find((l) => l.code === lang)?.code ?? null
}

/**
 * The language to show. An explicit choice wins (the ?lang= address parameter, then a saved choice); otherwise
 * the first browser language we support, in the visitor's order of preference; otherwise English.
 */
export function resolveLocale(
  browserTags: readonly string[],
  saved?: string | null,
  param?: string | null,
): string {
  const fromParam = matchTag(param)
  if (fromParam) return fromParam
  if (isSupported(saved)) return saved
  for (const tag of browserTags) {
    const match = matchTag(tag)
    if (match) return match
  }
  return FALLBACK
}
