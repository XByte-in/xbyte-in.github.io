# XByte website

The company site at <https://xbyte-in.github.io/>: who XByte is, every published game, contact details, the
privacy policy (`/privacy/`) and the terms of use (`/terms/`).

React + Vite + TypeScript with no other runtime libraries. No ads. Google Analytics counts visitors who agree
to it; for everyone else there are no cookies and no request to any other company's server. Hosted on GitHub Pages; every push to `main` is published automatically.

AI agents working here: read [AGENTS.md](AGENTS.md) first. It has the checklist every change must pass.

**Contents:** [TODO](#todo) · [Good to have](#good-to-have) · [Go-live steps](#go-live-steps) ·
[Commands](#commands) · [How the site works](#how-the-site-works) · [Content: where to change what](#content-where-to-change-what) ·
[When the game changes](#when-the-game-changes) · [Must not break](#must-not-break) · [Known limits](#known-limits)

## TODO

Things only the owner can do, or that need the owner's decision. Most important first.

| # | What | Why | How |
|---|---|---|---|
| 1 | In Google Search Console, check that the sitemap was read | The site was verified, the sitemap submitted and indexing of the home page requested on 19 December 2026. The sitemap showed "Couldn't fetch" at first, which is usual for a new site | <https://search.google.com/search-console> → Sitemaps: the status should become "Success" with 162 pages (90 before 30 December 2026). If it has not after a day, remove it and submit `https://xbyte-in.github.io/sitemap.xml` again. Later, look at Pages for anything Google could not index |
| 2 | When the Play Console account opens, create the app and fill in its forms | The US$25 registration was paid on 19 December 2026 and Google was still activating the account. Everything to enter is prepared | The game project's `golive.md`, Parts 3 to 6. Privacy policy address: `https://xbyte-in.github.io/privacy/`. Build to upload: version 1.0.17 or later (older builds contain the ads software, which the privacy policy no longer describes). If the Console still shows the sign-up page 48 hours after payment, contact Google Play developer support with the transaction ID from <https://pay.google.com> → Activity |
| 3 | Have the terms of use read by someone with legal knowledge | They were drafted for this site, not reviewed. They state: free games, no in-app purchases, ages 13+, governed by the laws of India | `src/content/legal/en/terms.md` |
| 4 | When Block Unblock is live on Google Play, switch on its store button | The card says "Coming soon on Google Play" until then | Set `published: true` in `src/data/games.ts` (or ask the agent) |
| 5 | Check the tab icon and the LinkedIn button on your own computer | Neither can be tested without a visible browser | Tab icon: correct in light and dark browser theme. Button: opens your LinkedIn profile, and a stranger can message you there |
| 6 | Have the translations proofread, the legal pages first | All 17 translations were written without a native-speaker review | Page text: `src/locales/`. Legal pages: `src/content/legal/` |
| 7 | Only when ads return to the game: have the privacy policy and the terms of use updated first, then check the consent message and the app-ads.txt status in AdMob | Ads were removed from Block Unblock on 29 December 2026, and both legal pages now say there are none. The site keeps serving `app-ads.txt` for later | AdMob → Privacy & messaging (message published), and Apps → app-ads.txt (status "Authorized") |
| 8 | In Google Analytics, check two settings, and after publishing check that visits arrive | The privacy policy says that data about individual visits is kept for up to 14 months and is not used for advertising | <https://analytics.google.com> → Admin → Data collection and modification. Data retention: 2 or 14 months. Data collection: Google signals off. Then open the live site, choose "Accept", and look at Reports → Realtime |

## Good to have

Not needed, but each would improve the site. Ask the agent for any of them.

- **Own domain** (for example `xbyte.in`) in place of `xbyte-in.github.io`. Looks more professional and survives
  a change of host. Needs the domain bought and one DNS record; `app-ads.txt` and the store's website field must
  then use the new address.
- **A business email** (for example `hello@<domain>`) in place of the personal Gmail address. Change it in
  `src/config.ts` and in both legal pages in all 18 languages.
- **Translated banners.** The banner's tagline "Place. Slide. Unblock." is English in every language. The game's
  font has no Arabic, Thai, Chinese, Japanese or Korean letters, so those need other lettering.
- **Light-theme captures of Memory and the sticker album.** The light screenshot set has five screens, the dark
  one six. Needs two more captures in the game's screenshot tool.
- **Newer versions of the GitHub Actions used for publishing.** The workflow runs with a warning that
  `actions/checkout@v4`, `actions/setup-node@v4` and the upload step were written for Node.js 20. It works today.
- **A speed and accessibility report** (Lighthouse) on the live site, and fixes for what it finds.

## Go-live steps

### Publishing a change (every time)

1. `npm test` and `npm run build` succeed.
2. The change has been looked at on the local server (`npm run dev`) in light and dark, on a phone and a desktop
   width, and in at least English, Arabic and Japanese.
3. Commit on `main`.
4. `git push origin main`. The "Deploy to GitHub Pages" workflow tests, builds and deploys; it takes about a
   minute. Watch it under the repository's Actions tab, or with `gh run watch`.
5. Check the live site: the changed page, one other language, and that these still answer:
   <https://xbyte-in.github.io/app-ads.txt>, <https://xbyte-in.github.io/sitemap.xml>.
6. Browsers keep old pictures and tab icons for a while. Use a hard refresh (Cmd+Shift+R) or a private window
   before deciding something did not change.

If the workflow fails, the live site stays as it was. Read the failed step's log, fix it, and push again.

### One-time setup (done; here in case the repository is ever recreated)

1. The repository must be named `xbyte-in.github.io` in the `XByte-in` organisation for the site to be at the
   root address.
2. Settings → Pages → Source: **GitHub Actions**. Only an admin can set it. With "Deploy from a branch" the site
   would be blank.
3. On a free plan the repository must be public for Pages to work.

### When a game goes live on Google Play

1. Open `https://play.google.com/store/apps/details?id=<package name>` and make sure the page loads.
2. Set `published: true` for the game in `src/data/games.ts`, then publish as above.
3. In Play Console, the store listing's website is `https://xbyte-in.github.io` and the privacy policy link works.
4. If the game shows ads: in AdMob, link the app to its store page and wait for app-ads.txt to show "Authorized" (it can take a day).

### Adding a new game to the site

1. Pictures in `public/images/<id>/` (WebP): `icon.webp`, a banner for the dark theme (`feature.webp`) and for
   the light theme (`light/feature.webp`), and its screenshots about 540 px wide in every language and both
   themes as `screens/<language>/<dark|light>/<name>.webp`.
2. Its texts in **every** file in `src/locales/`.
3. An entry in `src/data/games.ts`.
4. Its own section, a `### <Game name>` heading and a list under it, in the privacy policy ("Information about
   each game") and in the terms of use ("Terms for each game"), in all 18 languages, with a new effective date.
   Say there what the game saves, which phone features it uses, and its price, age and ads. If a general section is
   not true for the new game, correct that too. `npm test` fails while a game has no section.
5. Its own page's text: add the game to `GAMES` in `scripts/game-pages.py` and run it.
6. `python3 scripts/link-preview.py`, so that the game is in the picture shown when a page is shared.

### Each game's own page

`/games/<id>/`, in every language, so that a search engine can show a game by itself. It has the game's full Google
Play description (`src/content/games/<language>/<id>.md`, written by `scripts/game-pages.py` from the game's
`StoreListing/text/`; do not edit it here), its screens, and links to the other games. A new entry in
`src/data/games.ts` gets its page, sitemap lines and links by itself; the tests fail until its text exists.

Under the text are questions and answers: `faq` in `src/data/games.ts` lists them, and the texts are `faq.<name>.q` and
`faq.<name>.a` in every language. Check them when a game changes, above all the ones about price, offline play and Android
version. Each screenshot is described in words by `shot.<game id>.<name>`. The search description is the game's tagline.

### Guides

`/guides/<id>/`: pages that answer something people search for, with links to the games. They are in all 18
languages and linked from the home page and the game pages. To add one: an entry in `src/data/guides.ts`, its text in every
language as `src/content/guides/<code>/<id>.md` (no `###` headings), and `guide.<id>.title` and `guide.<id>.summary` in
every file in `src/locales/`. A changed tip has to be changed in all of them. The tips about scoring
and special bars follow the rules in Block Unblock's code (`Scoring.cs`, `UbLevels.cs`): check them when those change.

### The hand of cards at the top of the home page

It shows screens of every game in `src/data/games.ts`, so a new game joins it by itself. It holds up to 8 cards:
four screens of each of two games, then fewer of each as games are added, but at least one (`heroScreens`). The card
under the pointer, or the one tapped on a phone, comes to the top (`src/components/HeroFan.tsx`). A click on it,
or a second tap, opens that game's section.

### Games open and close

Each game is a section that opens and closes, on the home page and in both legal pages, so the pages stay short as
games are added. On the home page every game starts closed; in the legal pages every game starts open. A link to a
game's section opens it: `/#brainiac`, `/privacy/#brainiac`, `/terms/#brainiac`. The general parts of the legal pages apply to every game.

## Commands

| Goal | Command |
|---|---|
| Install once | `npm install` |
| Run locally at <http://localhost:5173> | `npm run dev` |
| Tests | `npm test` |
| Production build into `dist/` | `npm run build` |
| Look at the production build at <http://localhost:4173> | `npm run preview` |
| Remake Block Unblock's screenshots (18 languages, 2 themes) | `python3 scripts/game-screens.py <game project>` |
| Remake Brainiac's pictures and texts (18 languages) | `python3 scripts/brainiac.py <brainiac project>` |
| Remake Bloopsies' pictures and texts (18 languages) | `python3 scripts/bloopsies.py <bloopsies project>` |
| Redraw Block Unblock's light banner | `python3 scripts/feature-light.py <game project>` |
| Renew the text of each game's page | `python3 scripts/game-pages.py` (after `brainiac.py` and `bloopsies.py`) |
| Redraw the picture shown when a page is shared (`og.jpg`, 1200 × 630) | `python3 scripts/link-preview.py` |
| Remake the logo and tab icons | `python3 scripts/logo.py <game project>` |

The Python scripts need Pillow (`pip install pillow`) and the path to the game project: Brainiac's for
`brainiac.py`, Block Unblock's for the others.

## How the site works

### Languages

The site is in the same 18 languages as the Block Unblock game. Each language has its own address, so search
engines can index every one: English at the root (`/`, `/privacy/`, `/terms/`), the others under their code
(`/fr/`, `/fr/privacy/`, `/zh-Hant/terms/`).

A visitor who opens an address with no language in it gets, in this order: the language in `?lang=<code>`, a
language they chose earlier with the picker (kept in the browser's local storage), the first of their browser's
languages that is supported, and otherwise English. The address then changes to that language's page. The
matching rules are the game's own (`src/i18n/locales.ts` mirrors the game's `Languages.cs`).

`npm test` fails if a language is missing a text or a placeholder, if a translated legal page does not have the
same sections, list items, table rows and links as the English one, or if a language is missing a screenshot.

### Theme

The site is light or dark to match the browser's setting, and keeps following it. The sun/moon button in the
header overrides that; the choice is kept in the browser's local storage, and picking the browser's own theme
again clears it (`src/theme.ts`; a few lines in `index.html` apply a saved choice before the first paint).

Pictures that exist in a dark and a light version (game screenshots, the banner, the logo) are both in the page,
marked `only-dark` and `only-light`; the stylesheet shows one. The hidden one is never downloaded.

The tab icon is the logo's X mark alone, because the whole badge is unreadable at tab size. It follows the
**browser's** theme, not the header button, because the tab bar's colour is the browser's: a dark X for light
tab bars, a light X for dark ones. The header shows the whole badge.

### Search engines

- The build writes real HTML for every page in every language (`scripts/prerender.mjs`, 162 pages), so crawlers
  read the text without running JavaScript. In the browser React takes that HTML over.
- Each page has its own title and description in its language, a canonical address, `hreflang` links to the same
  page in every other language, Open Graph tags for link previews, and (on the home page) structured data about
  XByte and its games. All of it comes from `src/seo.ts`.
- `sitemap.xml` is generated by the build; `public/robots.txt` points to it.
- IndexNow tells Bing and some other search engines about new and changed pages. Google does not use it and is not
  affected. `public/<32 characters>.txt` holds the key, which is public by design and only proves that the site is
  ours. After a publish that changes pages, run `node scripts/indexnow.mjs`: it sends every address in the live sitemap.
- The dev server (`npm run dev`) has none of this: it draws pages in the browser only. Use `npm run build` and
  `npm run preview` to see what search engines get.
- A new page address needs an entry in `ROUTES` and `parsePath` in `src/paths.ts`; the build then writes it in
  every language. `404.html` covers any other address and is kept out of search results.

- `llms.txt`, a short summary for AI assistants, is written by the build from the same titles and summaries (`llmsText`).

### Speed and safety

- **Pictures:** every game screen also exists 240 and 360 pixels wide, and the browser takes the one that fits. After making
  new screens or a new logo, run `python3 scripts/small-pictures.py`; `npm test` fails when a small copy is missing.
- **Loading:** the build (`scripts/prerender.mjs`) puts the stylesheet into each page and names the page's text files in its
  head, so the first paint waits for less.
- **What a page may load:** the build adds a content security policy: only the site's own files, and Google Analytics
  after consent. A new outside service must be added to `policy` in `scripts/prerender.mjs`, or the browser blocks it. The dev
  server has no policy, so check with `npm run build` and `npm run preview`.
- **Compression:** GitHub Pages compresses pages, scripts and texts with gzip by itself. It does not offer Brotli and ignores
  ready-made `.br` or `.gz` files, so the build makes none.
- **Not possible on GitHub Pages:** it sends its own headers and has no setting for them. Longer caching (it is always 10
  minutes), `X-Frame-Options`, `Cross-Origin-Opener-Policy` and a stricter HSTS need the site's own domain behind a
  service such as Cloudflare. Speed reports list these, and they can be ignored until then.

### Visitor numbers (Google Analytics)

`src/analytics.ts`, with the Measurement ID in `src/config.ts`. A first visit shows a question at the bottom of the
window (`src/components/ConsentBanner.tsx`). Nothing is requested from Google before "Accept". The answer is kept in the
browser's local storage; "Cookie settings" in the footer asks again, and "Decline" then stops the count and deletes
Google's cookies; the browser is also told to refuse requests to other servers, so events Google's tag had not sent
yet are dropped. Advertising features are switched off in the code. The cookies last up to 2 years, Google's default
and what the privacy policy says; Google's tag ignored a shorter `cookie_expires` set in the code (tried 30 December 2026).

- Only `https://xbyte-in.github.io` is counted. On the local server the question shows, but nothing is sent.
- Moves between pages are counted by Analytics' own "Enhanced measurement" (Page changes based on browser history
  events). Keep it on in the property, and do not add page views in the code: each move would count twice.
- Do not add the Tag Manager container `GTM-PL67N5PV`, which holds the same Measurement ID, for the same reason.

### Contact: LinkedIn only

Since 30 December 2026 the contact section, its menu links and the contact buttons lead to LinkedIn, at the owner's request.
`showEmail` in `src/config.ts` adds the email address back everywhere, and `showContact` switches all of it off. The privacy
policy and the terms keep the email address: Google Play requires a contact in a game's privacy policy.

### The page for clients

`/work-with-us/`, in every language (`src/components/WorkPage.tsx`, texts `work.*`): what XByte can build, how a project
runs, examples and the contact button. It promises that scope, schedule and price are agreed before work starts and that
the client gets versions to try; keep it to what the owner really does.

### The "Send an email" button (only while `showEmail` is on)

It is a `mailto:` link, which opens the visitor's own email app. A computer with no email app set up does
nothing with such a link, and a page cannot find that out in advance. So on a computer the page checks about a
second after the click whether it still has the focus; if it does, nothing opened, and Gmail's compose page
opens in a new tab. Phones use `mailto:` alone (`src/email.ts`).

### Publishing

`.github/workflows/deploy.yml` tests, builds and deploys every push to `main` to GitHub Pages.

Publishing replaces the site's script and text files, so a page a visitor already had open asks for files that are gone.
It then loads its address again and gets the new version (`vite:preloadError` in `src/main.tsx`).

## Content: where to change what

| What | Where |
|---|---|
| Company name, contact email, LinkedIn link | `src/config.ts`. The email is also written in both legal pages, in all 18 languages |
| Page text | `src/locales/<code>.json`: one flat file per language, same keys as `en.json` |
| Privacy policy, terms of use | `src/content/legal/<code>/privacy.md` and `terms.md` |
| Guides | `src/data/guides.ts` and `src/content/guides/<code>/<id>.md` |
| Games, their modes, features and store link | `src/data/games.ts`. The line above the games on the home page (`games.subtitle`) names each game, in every language |
| The second name search engines read ("XByte Games") | `alternateName` in `src/config.ts` |
| Sections of the home page | `src/components/Home.tsx` |
| Colours, spacing, layout | `src/styles.css` |
| Titles, descriptions, link previews, structured data | `src/seo.ts` |

The legal pages use a small subset of Markdown: `#`/`##` headings, `###` for a game's collapsible section, paragraphs, `-` and `1.` lists, pipe tables,
`**bold**`, `*italic*` and `[text](url)`. Nothing else is rendered. English is the version that applies; the
translated pages say so at the top. A change to a policy needs a new effective date in all 18 files.

## When the game changes

| The game changed in | Do this here |
|---|---|
| How it looks | Rerun the game's screenshot capture (`ScreenshotTool.CaptureStore`), then `python3 scripts/game-screens.py <game project>` and `python3 scripts/small-pictures.py` |
| Features or modes | Update the `bu.*` texts in all 18 languages, from the game's `StoreListing/text/` files, then `python3 scripts/game-pages.py` |
| Data it handles, ads, permissions | Update the privacy policy in all 18 languages, with a new effective date |
| Languages | `src/i18n/locales.ts` must match the game's `Languages.cs`; a new language needs its locale file, legal pages and screenshots |
| Store page went live | `published: true` in `src/data/games.ts` |

## Must not break

- **The `google-site-verification` tag in `index.html`**: it proves ownership to Google Search Console. Removing
  it un-verifies the site there.
- **`public/app-ads.txt`**: AdMob reads it from `https://xbyte-in.github.io/app-ads.txt` to allow ads in the
  games. It must stay, with its content unchanged.
- **The IndexNow key file in `public/`** (32 characters and `.txt`): its name and its content must stay the same as
  each other, or Bing refuses the addresses we send.
- **Pages source "GitHub Actions"**: with any other setting a push to `main` shows a blank site.
- **Page addresses**: `/privacy/`, `/terms/` and the language addresses are linked from the game, the store and
  search engines. Do not rename them.
- **The `main` branch is protected**: a ruleset blocks deleting it and force pushes to it. Plain pushes, which
  is how the site is published, are allowed. Do not add a "require a pull request" rule unless publishing is
  changed to match. Issues are switched off.
- **No secrets**: the repository is public. The game's repository is private because it holds the signing key;
  only pictures and text are copied from it.

## Known limits

- **Translations** were written without a native-speaker review.
- **The terms of use** were drafted for this site and have not had a legal review.
- **Safari** uses one tab icon for light and dark tab bars.
- **"Send an email" on a computer without Gmail** ends at Google's sign-in page when no email app opens; the
  address is shown next to the button for that case. If an email app opens without taking the focus from the
  browser, the Gmail tab may open as well.
- **Banner tagline** is English in every language.
- **Light-theme screenshots** have five screens, dark ones six.
- **Visitor numbers are lower than the real traffic.** Visitors who decline, do not answer or block Google Analytics
  are not counted.
