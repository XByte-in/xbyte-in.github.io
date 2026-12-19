// GitHub Pages serves static files only. The site is a single-page app, so every route needs its own copy of
// index.html to open directly (and to be found by search engines); 404.html covers any other address.
import { copyFileSync, mkdirSync } from 'node:fs'

const routes = ['privacy', 'terms']
for (const route of routes) {
  mkdirSync(`dist/${route}`, { recursive: true })
  copyFileSync('dist/index.html', `dist/${route}/index.html`)
}
copyFileSync('dist/index.html', 'dist/404.html')
console.log(`postbuild: wrote ${routes.map((r) => `${r}/index.html`).join(', ')} and 404.html`)
