// Tells Bing and the other IndexNow search engines about every page in the live sitemap. Google does not take part.
// Run it by hand after a publish that changes pages: node scripts/indexnow.mjs (add --dry-run to send nothing).
import { readdirSync, readFileSync } from 'node:fs'

const site = 'https://xbyte-in.github.io'
const folder = new URL('../public/', import.meta.url)

// The key is public by design: the file on the site only proves that the sender controls the site.
const file = readdirSync(folder).find((name) => /^[0-9a-f]{32}\.txt$/.test(name))
if (!file) throw new Error('No IndexNow key file in public/')
const key = readFileSync(new URL(file, folder), 'utf8').trim()
const keyLocation = `${site}/${file}`

async function read(address) {
  const response = await fetch(address)
  if (!response.ok) throw new Error(`${address} answered ${response.status}`)
  return response.text()
}

const urlList = [...(await read(`${site}/sitemap.xml`)).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
if (urlList.length === 0) throw new Error('The live sitemap lists no pages')
console.log(`${urlList.length} pages in the live sitemap`)

if (process.argv.includes('--dry-run')) {
  console.log(`Dry run: nothing sent. Key file: ${keyLocation}`)
} else {
  if ((await read(keyLocation)).trim() !== key) throw new Error('The live key file does not match: publish it first')
  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(site).host, key, keyLocation, urlList }),
  })
  console.log(`IndexNow answered ${response.status} ${await response.text()}`)
  // 200: accepted. 202: accepted, the key is still being checked.
  if (!response.ok) process.exitCode = 1
}
