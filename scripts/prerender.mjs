// Writes every page's finished HTML into dist/, one file per page and language, so that search engines (and
// visitors, before the JavaScript has loaded) get the real text, with each page's own title, description and
// language links. GitHub Pages serves files only: "/fr/privacy/" works because dist/fr/privacy/index.html exists.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const { renderPage, pages, sitemapXml, llmsText } = await import('../dist-ssr/entry-server.js')
const manifest = JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8'))

// The stylesheet goes into each page, so the first paint does not wait for another file.
const STYLES = /<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/
let template = readFileSync('dist/index.html', 'utf8')
if (!STYLES.test(template)) throw new Error('prerender: index.html has no stylesheet')
template = template.replace(STYLES, (_, file) => `<style>${readFileSync(`dist/${file}`, 'utf8').trim()}</style>`)

// What a page may load: only its own files, and Google Analytics for visitors who accept (src/analytics.ts). The script in
// index.html is allowed by its fingerprint. GitHub Pages cannot send headers, so the rule is a tag in the page; the dev
// server has none.
const inline = [...template.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(([, code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`)
const google = 'https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com'
const policy = [
  "default-src 'self'",
  `script-src 'self' ${inline.join(' ')} https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: ${google}`,
  `connect-src 'self' ${google}`,
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')
const CHARSET = '<meta charset="utf-8" />'
if (!template.includes(CHARSET)) throw new Error('prerender: index.html has lost its charset tag')
template = template.replace(CHARSET, () => `${CHARSET}\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`)

/** Tags that fetch a page's text files together with the script instead of after it. */
function preloads(texts) {
  return texts.map((text) => {
    const chunk = manifest[text] ?? manifest[`${text}?raw`]
    if (!chunk) throw new Error(`prerender: the build has no file for ${text}`)
    return `<link rel="modulepreload" crossorigin href="/${chunk.file}">`
  }).filter((tag) => !template.includes(tag.match(/href="[^"]+"/)[0])).map((tag) => `    ${tag}\n`).join('')
}
const SEO = /<!--seo:start[\s\S]*?<!--seo:end-->/
const ROOT = '<div id="root"></div>'
if (!SEO.test(template) || !template.includes(ROOT)) throw new Error('prerender: index.html has lost its seo markers or its root element')

async function write(file, locale, route) {
  const page = await renderPage(locale, route)
  if (!page.html.includes('<h1')) throw new Error(`prerender: ${file} has no heading; the page did not render`)
  const html = template
    .replace('<html lang="en">', `<html lang="${locale}" dir="${page.dir}" data-prerendered="${locale}:${route}">`)
    .replace(SEO, () => page.head)
    .replace('</head>', () => `${preloads(locale === 'en' ? page.texts.slice(1) : page.texts)}  </head>`)
    .replace(ROOT, () => `<div id="root">${page.html}</div>`)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
  return page
}

// The English home page is dist/index.html itself, which is also the template, so it is written last.
const [home, ...others] = pages
for (const { locale, route } of others) {
  const prefix = locale === 'en' ? '' : `/${locale}`
  await write(`dist${prefix}${route === 'home' ? '' : `/${route}`}/index.html`, locale, route)
}
await write('dist/404.html', 'en', 'notFound')
await write('dist/index.html', home.locale, home.route)

writeFileSync('dist/sitemap.xml', sitemapXml(new Date().toISOString().slice(0, 10)))
const english = JSON.parse(readFileSync('src/locales/en.json', 'utf8'))
writeFileSync('dist/llms.txt', llmsText((key) => english[key] ?? key))
rmSync('dist/.vite', { recursive: true, force: true })
rmSync('dist-ssr', { recursive: true, force: true })
console.log(`prerender: wrote ${pages.length} pages, 404.html, sitemap.xml and llms.txt`)
