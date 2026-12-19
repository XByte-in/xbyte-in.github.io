// Writes every page's finished HTML into dist/, one file per page and language, so that search engines (and
// visitors, before the JavaScript has loaded) get the real text, with each page's own title, description and
// language links. GitHub Pages serves files only: "/fr/privacy/" works because dist/fr/privacy/index.html exists.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const { renderPage, locales, routes, sitemapXml } = await import('../dist-ssr/entry-server.js')
const template = readFileSync('dist/index.html', 'utf8')
const SEO = /<!--seo:start[\s\S]*?<!--seo:end-->/
const ROOT = '<div id="root"></div>'
if (!SEO.test(template) || !template.includes(ROOT)) throw new Error('prerender: index.html has lost its seo markers or its root element')

async function write(file, locale, route) {
  const page = await renderPage(locale, route)
  if (!page.html.includes('<h1')) throw new Error(`prerender: ${file} has no heading; the page did not render`)
  const html = template
    .replace('<html lang="en">', `<html lang="${locale}" dir="${page.dir}" data-prerendered="${locale}:${route}">`)
    .replace(SEO, () => page.head)
    .replace(ROOT, () => `<div id="root">${page.html}</div>`)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
  return page
}

// The English home page is dist/index.html itself, which is also the template, so it is written last.
const pages = locales.flatMap((locale) => routes.map((route) => ({ locale, route })))
const home = pages.shift()
for (const { locale, route } of pages) {
  const prefix = locale === 'en' ? '' : `/${locale}`
  await write(`dist${prefix}${route === 'home' ? '' : `/${route}`}/index.html`, locale, route)
}
await write('dist/404.html', 'en', 'notFound')
await write('dist/index.html', home.locale, home.route)

writeFileSync('dist/sitemap.xml', sitemapXml(new Date().toISOString().slice(0, 10)))
rmSync('dist-ssr', { recursive: true, force: true })
console.log(`prerender: wrote ${pages.length + 1} pages, 404.html and sitemap.xml`)
