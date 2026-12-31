import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { analyticsCookies, isLiveSite, readConsent } from './analytics'
import { SECTIONS } from './components/Header'
import { analyticsId, contact, showContact, showEmail } from './config'
import { games, HERO_CARDS, heroScreens, screenshotUrls, screenSizes } from './data/games'
import { guides } from './data/guides'
import { describe, expect, it } from 'vitest'
import { isPhone, mailtoLink, webComposeLink } from './email'
import { LOCALES, matchTag, resolveLocale } from './i18n/locales'
import { parseMarkdown, sectionId } from './markdown'
import { buildPath, localizeHref, parsePath } from './paths'
import { excerpt, headTags, llmsText, pageMeta, sitemapXml } from './seo'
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

describe('the hand of cards on the home page', () => {
  const of = (count: number) => Array.from({ length: count }, (_, n) => ({ ...games[0], id: `g${n}` }))

  it.each([1, 2, 5, 12, 20])('shows every one of %i games, and stays a hand', (count) => {
    const screens = heroScreens(of(count), 'en', 'dark')
    for (const game of of(count)) expect(screens.some((s) => s.id === game.id && s.src.includes(`/${game.id}/`))).toBe(true)
    expect(new Set(screens.map((s) => s.src)).size).toBe(screens.length)
    expect(screens.length).toBeLessThanOrEqual(Math.max(HERO_CARDS, count))
  })

  it('takes the games in turn', () => {
    expect(heroScreens(of(3), 'en', 'light').slice(0, 4).map((s) => s.id)).toEqual(['g0', 'g1', 'g2', 'g0'])
  })
})

describe('the page of each game', () => {
  const pages = LOCALES.flatMap((l) => games.map((game) => [l.code, game.id] as const))
  it.each(pages)('exists in %s for %s, with the same parts as in English', (code, id) => {
    const parts = (locale: string) => parseMarkdown(read(`./content/games/${locale}/${id}.md`)).map((b) => (b.type === 'ul' ? `ul${b.items.length}` : b.type))
    expect(parts(code)).toEqual(parts('en'))
    const source = read(`./content/games/${code}/${id}.md`)
    expect(source).not.toMatch(/undefined|•/)
    const meta = pageMeta(code, `games/${id}`, (key) => messages(code)[key], source)
    expect(meta.title).toContain(games.find((game) => game.id === id)!.name)
    expect(meta.description.length).toBeGreaterThan(20)
    expect(meta.canonical).toBe(`https://xbyte-in.github.io${code === 'en' ? '' : `/${code}`}/games/${id}/`)
  })

  it('has an address in every language, a picture for sharing, and is in the sitemap', () => {
    expect(parsePath('/ja/games/brainiac/')).toEqual({ locale: 'ja', route: 'games/brainiac' })
    for (const wrong of ['/games/', '/games/nope/', '/home/', '/notFound/']) expect(parsePath(wrong).route, wrong).toBe('notFound')
    for (const game of games) {
      expect(existsSync(new URL(`../public/images/${game.id}/og.jpg`, import.meta.url))).toBe(true)
      expect(sitemapXml('2026-12-30')).toContain(`<loc>https://xbyte-in.github.io/fr/games/${game.id}/</loc>`)
    }
  })
})

describe('questions and screenshots of each game', () => {
  it.each(LOCALES.map((l) => l.code))('%s has an answer to every question and says what every screenshot shows', (code) => {
    const own = messages(code)
    for (const game of games) {
      for (const name of game.faq) for (const part of ['q', 'a']) expect(own[`faq.${name}.${part}`], name).toBeTruthy()
      for (const name of new Set([...game.screenshots.dark, ...game.screenshots.light])) expect(own[`shot.${game.id}.${name}`], name).toBeTruthy()
    }
  })

  it.each(LOCALES.map((l) => l.code))('%s descriptions of the game pages are whole, not cut off', (code) => {
    for (const game of games) {
      const { description } = pageMeta(code, `games/${game.id}`, (key) => messages(code)[key])
      expect(description).toBe(messages(code)[game.taglineKey])
      expect(description.length).toBeLessThanOrEqual(160)
    }
  })
})

describe('guides', () => {
  const guideText = (code: string, id: string) => read(`./content/guides/${code}/${id}.md`)
  // What must be the same in every language: the order of headings, lists and tables, the links and the scores.
  const shape = (source: string) => ({
    blocks: parseMarkdown(source).map((b) => (b.type === 'ul' || b.type === 'ol' ? `${b.type}${b.items.length}` : b.type)),
    links: [...source.matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1]),
    scores: parseMarkdown(source).flatMap((b) => (b.type === 'table' ? b.rows : [])),
  })

  it.each(LOCALES.map((l) => l.code))('%s has every guide, built like the English one, with a short summary', (code) => {
    for (const { id } of guides) {
      const source = guideText(code, id)
      expect(shape(source), id).toEqual(shape(guideText('en', id)))
      expect(source).not.toMatch(/^### /m) // shown as a game's section, which a guide has none of
      expect(messages(code)[`guide.${id}.summary`].length, id).toBeLessThanOrEqual(160)
      if (code !== 'en') expect(source).not.toBe(guideText('en', id))
    }
  })

  it('link to pages and games that exist, and have an address in every language', () => {
    for (const { id, games: about } of guides) {
      for (const link of shape(guideText('en', id)).links) expect(parsePath(link).route, link).not.toBe('notFound')
      for (const game of about) expect(games.map((g) => g.id)).toContain(game)
      expect(parsePath(`/fr/guides/${id}/`)).toEqual({ locale: 'fr', route: `guides/${id}` })
      expect(pageMeta('fr', `guides/${id}`, (key) => key, '# T').alternates).toHaveLength(LOCALES.length + 1)
    }
  })
})

describe('the section of each game', () => {
  const pages = LOCALES.flatMap((l) => ['privacy', 'terms'].map((name) => [l.code, name] as const))
  it.each(pages)('%s %s page has one for every game, in the home page’s order, with text in it', (code, name) => {
    const blocks = parseMarkdown(read(`./content/legal/${code}/${name}.md`))
    const sections = blocks.flatMap((b, i) => (b.type === 'h3' ? [{ id: sectionId(b.text), next: blocks[i + 1]?.type }] : []))
    expect(sections).toEqual(games.map((game) => ({ id: game.id, next: 'ul' })))
  })
})

describe('pages', () => {
  it('finds the page and language for an address', () => {
    expect(parsePath('/')).toEqual({ locale: null, route: 'home' })
    expect(parsePath('/index.html')).toEqual({ locale: null, route: 'home' })
    expect(parsePath('/privacy/')).toEqual({ locale: null, route: 'privacy' })
    expect(parsePath('/terms')).toEqual({ locale: null, route: 'terms' })
    expect(parsePath('/fr/')).toEqual({ locale: 'fr', route: 'home' })
    expect(parsePath('/zh-Hant/privacy/')).toEqual({ locale: 'zh-Hant', route: 'privacy' })
    expect(parsePath('/nope')).toEqual({ locale: null, route: 'notFound' })
    expect(parsePath('/fr/nope/')).toEqual({ locale: 'fr', route: 'notFound' })
    expect(parsePath('/en/').route).toBe('notFound') // English lives at the root only, so it has one address
  })

  it('gives every language its own address, with English at the root', () => {
    expect(buildPath('en', 'home')).toBe('/')
    expect(buildPath('en', 'terms')).toBe('/terms/')
    expect(buildPath('ar', 'home')).toBe('/ar/')
    expect(buildPath('zh-Hans', 'privacy')).toBe('/zh-Hans/privacy/')
    expect(localizeHref('ja', '/#games')).toBe('/ja/#games')
    for (const l of LOCALES) expect(parsePath(buildPath(l.code, 'privacy'))).toEqual({ locale: l.code === 'en' ? null : l.code, route: 'privacy' })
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

describe('visitor numbers', () => {
  it('count only a visitor who said yes: anything else saved means the question is asked', () => {
    expect(readConsent('granted')).toBe('granted')
    expect(readConsent('denied')).toBe('denied')
    for (const other of [null, '', 'true']) expect(readConsent(other)).toBeNull()
  })

  it('count the published site only', () => {
    expect(isLiveSite('https://xbyte-in.github.io')).toBe(true)
    for (const other of ['http://localhost:5173', 'http://xbyte-in.github.io', 'https://example.com']) expect(isLiveSite(other)).toBe(false)
  })

  it('find Google’s cookies, and no others, to delete', () => {
    expect(analyticsCookies('a=1; _ga=GA1.1.2.3; _ga_2WW3HNX0BR=GS2.1; _gab=2')).toEqual(['_ga', '_ga_2WW3HNX0BR'])
    expect(analyticsCookies('')).toEqual([])
  })

  it('load Google’s tag from the code that waits for consent, never from the page itself', () => {
    expect(analyticsId).toMatch(/^G-[A-Z0-9]+$/)
    expect(read('../index.html')).not.toMatch(/googletagmanager|gtag|GTM-/)
  })

  it.each(LOCALES.map((l) => l.code))('%s privacy policy explains them, with the buttons’ own names', (code) => {
    const policy = read(`./content/legal/${code}/privacy.md`)
    expect(policy).toContain('**Google ')
    for (const key of ['consent.accept', 'consent.decline', 'consent.settings']) expect(policy, key).toContain(messages(code)[key])
  })
})

describe('contact details', () => {
  it('are in the menu only when the owner has them switched on', () => {
    expect(SECTIONS.some((s) => s.id === 'contact')).toBe(showContact)
  })

  it('do not give the email address to search engines while the owner has it off', () => {
    expect(JSON.stringify(headTags(pageMeta('en', 'home', (key) => key), 'en', 'home', (key) => key)).includes(contact.email)).toBe(showEmail)
  })

  it.each(LOCALES.map((l) => l.code))('%s page for clients has its own title and a whole description', (code) => {
    const meta = pageMeta(code, 'work-with-us', (key) => messages(code)[key])
    expect(meta.title).toBe(`${messages(code)['work.title']} – XByte`)
    expect(meta.description.length).toBeLessThanOrEqual(160)
    expect(parsePath(buildPath(code, 'work-with-us')).route).toBe('work-with-us')
  })

  it.each(LOCALES.map((l) => l.code))('%s legal pages always name a contact address: Google Play requires one', (code) => {
    for (const page of ['privacy', 'terms']) expect(read(`./content/legal/${code}/${page}.md`)).toContain(`mailto:${contact.email}`)
  })
})

describe('the "Send an email" button', () => {
  it('is a mailto: link, with Gmail’s compose page as the fallback address', () => {
    expect(mailtoLink('a@b.co')).toBe('mailto:a@b.co')
    expect(webComposeLink('a+x@b.co')).toBe('https://mail.google.com/mail/?view=cm&fs=1&to=a%2Bx%40b.co')
  })

  it('uses the fallback on computers only', () => {
    expect(isPhone('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36')).toBe(true)
    expect(isPhone('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)')).toBe(true)
    expect(isPhone('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36')).toBe(false)
  })
})

describe('what search engines read', () => {
  const t = (code: string) => (key: string) => messages(code)[key] ?? key

  it('gives each page its own address and names the same page in every language', () => {
    const meta = pageMeta('fr', 'privacy', t('fr'), read('./content/legal/fr/privacy.md'))
    expect(meta.canonical).toBe('https://xbyte-in.github.io/fr/privacy/')
    expect(meta.alternates).toHaveLength(LOCALES.length + 1)
    expect(meta.alternates).toContainEqual({ hreflang: 'en', href: 'https://xbyte-in.github.io/privacy/' })
    expect(meta.alternates).toContainEqual({ hreflang: 'zh-Hant', href: 'https://xbyte-in.github.io/zh-Hant/privacy/' })
    expect(meta.alternates).toContainEqual({ hreflang: 'x-default', href: 'https://xbyte-in.github.io/privacy/' })
    expect(meta.title).toMatch(/ – XByte$/)
  })

  it.each(LOCALES.map((l) => l.code))('%s pages have a title and a description of a sensible length', (code) => {
    for (const route of ['home', 'privacy', 'terms'] as const) {
      const source = route === 'home' ? undefined : read(`./content/legal/${code}/${route}.md`)
      const meta = pageMeta(code, route, t(code), source)
      expect(meta.title.length, `${route} title`).toBeGreaterThan(5)
      expect(meta.description.length, `${route} description`).toBeGreaterThan(20)
      expect(meta.description.length, `${route} description`).toBeLessThanOrEqual(200)
      expect(meta.description, route).not.toMatch(/\*\*|\]\(/)
    }
  })

  it('has no link to the GitHub account, at the owner’s request', () => {
    expect(JSON.stringify(pageMeta('en', 'home', t('en')))).not.toContain('github.com')
    for (const file of ['./config.ts', './components/Home.tsx', './seo.ts']) expect(read(file), file).not.toContain('github.com/')
  })

  it('keeps the "not found" page out of the index', () => {
    expect(pageMeta('en', 'notFound', t('en'))).toMatchObject({ canonical: null, alternates: [] })
  })

  it('shortens a long first paragraph at a word', () => {
    expect(excerpt('# T\n\n*meta*\n\n' + 'word '.repeat(60))).toMatch(/^(word )+word…$/)
    expect(excerpt('# T\n\nShort **bold** [link](https://x.y).')).toBe('Short bold link.')
  })

  it('lists every page in every language in the sitemap', () => {
    const xml = sitemapXml('2026-12-19')
    expect(xml.match(/<loc>/g)).toHaveLength(LOCALES.length * (4 + games.length + guides.length))
    expect(xml).toContain('<loc>https://xbyte-in.github.io/ko/terms/</loc>')
  })
})

describe('game screenshots', () => {
  it.each(LOCALES.map((l) => l.code))('%s has every screen as a picture, in the dark and the light theme', (code) => {
    for (const game of games)
      for (const theme of ['dark', 'light'] as const)
        for (const url of screenshotUrls(game, code, theme))
          for (const file of screenSizes(url).split(', ').map((size) => size.split(' ')[0]))
            expect(existsSync(new URL(`../public${file}`, import.meta.url)), file).toBe(true)
  })
})

describe('IndexNow', () => {
  it('has one key file, named after the key inside it', () => {
    const keys = readdirSync(new URL('../public/', import.meta.url)).filter((name) => /^[0-9a-f]{32}\.txt$/.test(name))
    expect(keys).toHaveLength(1)
    expect(`${read(`../public/${keys[0]}`)}.txt`).toBe(keys[0])
  })
})

describe('llms.txt', () => {
  it('lists every game and guide with its full address', () => {
    const text = llmsText((key) => messages('en')[key] ?? key)
    expect(text.startsWith('# XByte\n')).toBe(true)
    for (const page of [...games.map((g) => `games/${g.id}`), ...guides.map((g) => `guides/${g.id}`)])
      expect(text).toContain(`(https://xbyte-in.github.io/${page}/)`)
    expect(text).not.toMatch(/\((?:meta|work|footer|bu|br)\./)
  })
})

describe('who makes the games', () => {
  it.each(LOCALES.map((l) => l.code))('%s names XByte and every game above the list of games', (code) => {
    for (const name of ['XByte', ...games.map((game) => game.name)]) expect(messages(code)['games.subtitle']).toContain(name)
  })

  it('tells search engines both names of the site', () => {
    const head = headTags(pageMeta('en', 'home', (key) => key), 'en', 'home', (key) => key)
    const graph = JSON.parse(head.match(/<script type="application\/ld\+json">(.*)<\/script>/)![1])['@graph'] as Record<string, unknown>[]
    for (const type of ['Organization', 'WebSite'])
      expect(graph.find((item) => item['@type'] === type)).toMatchObject({ name: 'XByte', alternateName: 'XByte Games' })
  })
})
