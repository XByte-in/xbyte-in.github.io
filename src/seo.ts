import { company, contact, showContact, showEmail } from './config'
import { games, screenshotUrls, type Game } from './data/games'
import { guides } from './data/guides'
import { FALLBACK, LOCALES } from './i18n/locales'
import { parseMarkdown } from './markdown'
import { buildPath, ROUTES, type Route } from './paths'

/**
 * What search engines and link previews read about a page: its title and description in the page's language,
 * its one official address, and the addresses of the same page in the other languages. The same values are
 * written into each page's HTML at build time and kept up to date in the browser when the visitor moves around.
 */
export interface PageMeta {
  title: string
  description: string
  /** Absent for the "not found" page, which must not be indexed. */
  canonical: string | null
  alternates: { hreflang: string; href: string }[]
}

type Translate = (key: string) => string

const plain = (text: string) => text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*(.+?)\*/g, '$1')

/** The first real paragraph of a page's text, shortened to what a search result shows. */
export function excerpt(source: string, max = 160): string {
  const paragraph = parseMarkdown(source).find((b) => b.type === 'p' && !/^\*[^*].*\*$/.test(b.text))
  const text = paragraph && paragraph.type === 'p' ? plain(paragraph.text) : ''
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  const space = cut.lastIndexOf(' ')
  return (space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:、，]+$/, '') + '…'
}

export function pageMeta(locale: string, route: Route, t: Translate, source?: string): PageMeta {
  if (route === 'notFound')
    return { title: `${t('notFound.title')} – ${company.name}`, description: t('notFound.text'), canonical: null, alternates: [] }

  const heading = source ? parseMarkdown(source).find((b) => b.type === 'h1') : undefined
  const title = heading && heading.type === 'h1' ? plain(heading.text) : t(route === 'work-with-us' ? 'work.title' : route === 'privacy' ? 'footer.privacy' : route === 'terms' ? 'footer.terms' : 'games.title')
  const url = (code: string) => company.siteUrl + buildPath(code, route)
  const game = games.find((g) => route === `games/${g.id}`)
  const guide = guides.find((g) => route === `guides/${g.id}`)
  return {
    title: route === 'home' ? t('meta.title') : `${title} – ${company.name}`,
    // A game's or a guide's own short line is shown whole; the first paragraph of its text would be cut off.
    description: game ? t(game.taglineKey) : guide ? t(`guide.${guide.id}.summary`) : route === 'work-with-us' ? t('work.description') : route === 'home' || !source ? t('meta.description') : excerpt(source),
    canonical: url(locale),
    alternates: [...LOCALES.map(({ code }) => ({ hreflang: code, href: url(code) })), { hreflang: 'x-default', href: url(FALLBACK) }],
  }
}

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Structured data: on the home page who XByte is and which games it publishes; on a game's page, that game; on a guide, the article; on the page for clients, the service. */
function structuredData(locale: string, route: Route, t: Translate): object[] {
  const organisation = {
    '@type': 'Organization',
    '@id': `${company.siteUrl}/#organization`,
    name: company.name,
    alternateName: company.alternateName,
    url: `${company.siteUrl}/`,
    logo: `${company.siteUrl}/images/logo.png`,
    ...(showEmail ? { email: contact.email } : {}),
    ...(showContact ? { sameAs: [contact.linkedin] } : {}),
  }
  const site = {
    '@type': 'WebSite',
    '@id': `${company.siteUrl}/#website`,
    name: company.name,
    alternateName: company.alternateName,
    url: `${company.siteUrl}/`,
    inLanguage: LOCALES.map((l) => l.code),
    publisher: { '@id': organisation['@id'] },
  }
  const page = (game: Game) => company.siteUrl + buildPath(locale, `games/${game.id}`)
  const apps = games.filter((game) => route === 'home' || route === `games/${game.id}`).map((game) => ({
    '@type': ['MobileApplication', 'VideoGame'],
    '@id': `${company.siteUrl}/games/${game.id}/#game`,
    name: game.name,
    url: page(game),
    description: t(game.descriptionKey),
    operatingSystem: 'Android',
    applicationCategory: 'GameApplication',
    genre: t(game.genreKey),
    inLanguage: locale,
    image: company.siteUrl + game.icon,
    screenshot: screenshotUrls(game, locale, 'dark').map((s) => company.siteUrl + s),
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@id': organisation['@id'] },
    ...(game.published ? { installUrl: game.playUrl, sameAs: [game.playUrl] } : {}),
  }))
  if (route === 'home') return [organisation, site, ...apps]
  if (route === 'work-with-us') {
    const url = company.siteUrl + buildPath(locale, route)
    return [organisation, { '@type': 'Service', '@id': `${url}#service`, name: t('work.title'), description: t('work.description'), url, provider: { '@id': organisation['@id'] } }]
  }
  const guide = guides.find((g) => route === `guides/${g.id}`)
  if (guide) {
    const url = company.siteUrl + buildPath(locale, route)
    const publisher = { '@id': organisation['@id'] }
    return [organisation, {
      '@type': 'Article', '@id': `${url}#article`, headline: t(`guide.${guide.id}.title`), description: t(`guide.${guide.id}.summary`), mainEntityOfPage: url,
      image: `${company.siteUrl}/images/og.jpg`, datePublished: guide.published, inLanguage: locale, author: publisher, publisher,
    }]
  }
  const crumbs = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: company.name, item: company.siteUrl + buildPath(locale, 'home') },
      ...games.filter((game) => route === `games/${game.id}`).map((game) => ({ '@type': 'ListItem', position: 2, name: game.name, item: page(game) })),
    ],
  }
  return [organisation, ...apps, crumbs]
}

/** The page's <head> tags, as HTML, for the build. */
export function headTags(meta: PageMeta, locale: string, route: Route, t: Translate): string {
  // A game's page is shared with the game's banner, every other page with XByte's picture (scripts/link-preview.py).
  const game = games.find((g) => route === `games/${g.id}`)
  const image = `${company.siteUrl}/images/${game ? `${game.id}/` : ''}og.jpg`
  const tags = [
    `<title>${escape(meta.title)}</title>`,
    `<meta name="description" content="${escape(meta.description)}" />`,
    meta.canonical ? `<link rel="canonical" href="${meta.canonical}" />` : `<meta name="robots" content="noindex" />`,
    ...meta.alternates.map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />`),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${company.name}" />`,
    `<meta property="og:title" content="${escape(meta.title)}" />`,
    `<meta property="og:description" content="${escape(meta.description)}" />`,
    ...(meta.canonical ? [`<meta property="og:url" content="${meta.canonical}" />`] : []),
    `<meta property="og:locale" content="${locale.replace('-', '_')}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="${game ? 1024 : 1200}" />`,
    `<meta property="og:image:height" content="${game ? 500 : 630}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ]
  if (route === 'home' || route === 'work-with-us' || route.includes('/')) {
    const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': structuredData(locale, route, t) }).replace(/</g, '\\u003c')
    tags.push(`<script type="application/ld+json">${json}</script>`)
  }
  return tags.join('\n    ')
}

/** Brings the open page's <head> in line after the visitor moves to another page or language. */
export function applyHead(meta: PageMeta) {
  document.title = meta.title
  const set = (selector: string, attribute: string, value: string | null) => {
    const element = document.head.querySelector(selector)
    if (element && value !== null) element.setAttribute(attribute, value)
  }
  set('meta[name="description"]', 'content', meta.description)
  set('meta[property="og:title"]', 'content', meta.title)
  set('meta[property="og:description"]', 'content', meta.description)
  set('meta[property="og:url"]', 'content', meta.canonical)
  set('link[rel="canonical"]', 'href', meta.canonical)
  if (!meta.canonical) {
    // A page that must not be indexed (an unknown address reached inside the app) says so, and claims no address.
    document.head.querySelector('link[rel="canonical"]')?.remove()
    if (!document.head.querySelector('meta[name="robots"]')) {
      const robots = document.createElement('meta')
      robots.name = 'robots'
      robots.content = 'noindex'
      document.head.append(robots)
    }
  }
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => link.remove())
  for (const alternate of meta.alternates) {
    const link = document.createElement('link')
    link.rel = 'alternate'
    link.hreflang = alternate.hreflang
    link.href = alternate.href
    document.head.append(link)
  }
}

/** llms.txt: a short plain summary of the site, in English, for AI assistants. */
export function llmsText(t: Translate): string {
  const link = (title: string, route: Route, text: string) => `- [${title}](${company.siteUrl}${buildPath(FALLBACK, route)}): ${text}`
  return [
    `# ${company.name}`, '', `> ${t('meta.description')}`, '',
    '## Games', '', ...games.map((game) => link(game.name, `games/${game.id}` as Route, t(game.taglineKey))), '',
    '## Guides', '', ...guides.map((guide) => link(t(`guide.${guide.id}.title`), `guides/${guide.id}` as Route, t(`guide.${guide.id}.summary`))), '',
    '## Company', '', link(t('work.title'), 'work-with-us', t('work.description')),
    `- [${t('footer.privacy')}](${company.siteUrl}/privacy/)`, `- [${t('footer.terms')}](${company.siteUrl}/terms/)`, '',
  ].join('\n')
}

/** Every page address with its language versions, for sitemap.xml. */
export function sitemapXml(date: string): string {
  const entries = ROUTES.flatMap((route) =>
    LOCALES.map(({ code: locale }) => {
      const url = (code: string) => company.siteUrl + buildPath(code, route)
      const links = [...LOCALES.map(({ code }) => [code, url(code)]), ['x-default', url(FALLBACK)]]
        .map(([code, href]) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${href}" />\n`)
        .join('')
      return `  <url>\n    <loc>${url(locale)}</loc>\n    <lastmod>${date}</lastmod>\n${links}  </url>`
    }),
  )
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`
}
