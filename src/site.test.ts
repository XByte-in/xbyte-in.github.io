import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { composeLink } from './email'
import { LOCALES, matchTag, resolveLocale } from './i18n/locales'
import { parseMarkdown } from './markdown'
import { routeFor } from './router'
import { choiceToSave, resolveTheme } from './theme'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
const messages = (code: string): Record<string, string> => JSON.parse(read(`./locales/${code}.json`))
const placeholders = (text: string) => (text.match(/\{[a-z]+\}/g) ?? []).sort().join()

describe('choosing a language', () => {
  it('matches browser tags the way the game does', () => {
    expect(matchTag('de-AT')).toBe('de')
    expect(matchTag('pt_BR')).toBe('pt')
    expect(matchTag('in')).toBe('id')
    expect(matchTag('zh')).toBe('zh-Hans')
    expect(matchTag('zh-TW')).toBe('zh-Hant')
    expect(matchTag('zh-Hant-HK')).toBe('zh-Hant')
    expect(matchTag('zh-SG')).toBe('zh-Hans')
    expect(matchTag('hi-IN')).toBeNull()
    expect(matchTag('')).toBeNull()
  })

  it('takes the first supported browser language, in the visitor’s order', () => {
    expect(resolveLocale(['hi-IN', 'fr-CA', 'de'])).toBe('fr')
  })

  it('shows English when no browser language is supported', () => {
    expect(resolveLocale(['hi-IN', 'he'])).toBe('en')
    expect(resolveLocale([])).toBe('en')
  })

  it('lets a saved choice beat the browser, and ?lang= beat both', () => {
    expect(resolveLocale(['fr'], 'ja')).toBe('ja')
    expect(resolveLocale(['fr'], 'ja', 'ar')).toBe('ar')
    expect(resolveLocale(['fr'], 'xx', 'yy')).toBe('fr')
  })
})

describe('translations', () => {
  const english = messages('en')

  it('exist for exactly the supported languages', () => {
    const files = readdirSync(new URL('./locales', import.meta.url)).map((f) => f.replace('.json', '')).sort()
    expect(files).toEqual(LOCALES.map((l) => l.code).sort())
  })

  it.each(LOCALES.map((l) => l.code))('%s has every text, with the same placeholders', (code) => {
    const own = messages(code)
    expect(Object.keys(own).sort()).toEqual(Object.keys(english).sort())
    for (const [key, text] of Object.entries(own)) {
      expect(text.trim(), key).not.toBe('')
      expect(placeholders(text), key).toBe(placeholders(english[key]))
    }
  })

  // A translated legal page must keep every section, list item, table row and link of the English one.
  const shape = (source: string) => ({
    blocks: parseMarkdown(source).map((b) => (b.type === 'ul' ? `ul${b.items.length}` : b.type === 'table' ? `table${b.rows.length}` : b.type)),
    links: [...source.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]),
  })
  const pages = LOCALES.flatMap((l) => ['privacy', 'terms'].map((name) => [l.code, name] as const))
  it.each(pages)('%s %s page has the same structure and links as English', (code, name) => {
    expect(shape(read(`./content/legal/${code}/${name}.md`))).toEqual(shape(read(`./content/legal/en/${name}.md`)))
  })
})

describe('pages', () => {
  it('finds the page for an address', () => {
    expect(routeFor('/')).toBe('home')
    expect(routeFor('/index.html')).toBe('home')
    expect(routeFor('/privacy/')).toBe('privacy')
    expect(routeFor('/terms')).toBe('terms')
    expect(routeFor('/nope')).toBe('notFound')
  })

  it('reads the parts of a legal page', () => {
    const blocks = parseMarkdown('# T\n\ntext\n\n- a\n- b\n\n| x | y |\n| --- | --- |\n| 1 | 2 |\n')
    expect(blocks).toEqual([
      { type: 'h1', text: 'T' },
      { type: 'p', text: 'text' },
      { type: 'ul', items: ['a', 'b'] },
      { type: 'table', head: ['x', 'y'], rows: [['1', '2']] },
    ])
  })
})

describe('choosing a theme', () => {
  it('follows the browser when the visitor has not picked one', () => {
    expect(resolveTheme(null, true)).toBe('dark')
    expect(resolveTheme(undefined, false)).toBe('light')
    expect(resolveTheme('purple', false)).toBe('light')
  })

  it('lets the visitor’s choice beat the browser', () => {
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })

  it('saves a choice only when it differs from the browser, so picking the browser’s theme follows it again', () => {
    expect(choiceToSave('light', true)).toBe('light')
    expect(choiceToSave('dark', true)).toBeNull()
    expect(choiceToSave('light', false)).toBeNull()
  })
})

describe('the "Send an email" button', () => {
  const phone = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36'
  const computer = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36'

  it('opens the phone’s email app on a phone', () => {
    expect(composeLink('a@b.co', phone)).toEqual({ href: 'mailto:a@b.co', newTab: false })
    expect(composeLink('a@b.co', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)').newTab).toBe(false)
  })

  it('opens a compose window in a new tab on a computer', () => {
    expect(composeLink('a+x@b.co', computer)).toEqual({
      href: 'https://mail.google.com/mail/?view=cm&fs=1&to=a%2Bx%40b.co',
      newTab: true,
    })
  })
})
