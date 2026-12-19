# XByte website

The company site served at <https://xbyte-in.github.io/>: who XByte is, every published game, contact details,
the privacy policy (`/privacy/`) and the terms of use (`/terms/`). React + Vite + TypeScript, no other runtime
libraries, no cookies, no analytics, no third-party requests.

## Commands

| Goal | Command |
|---|---|
| Install once | `npm install` |
| Run locally at <http://localhost:5173> | `npm run dev` |
| Tests | `npm test` |
| Production build into `dist/` | `npm run build` |
| Look at the production build | `npm run preview` |

## Languages

The site is in the same 18 languages as the Block Unblock game and picks one the same way
(`src/i18n/locales.ts` mirrors the game's `Languages.cs`):

1. `?lang=<code>` in the address (for example `/?lang=ja`), handy for checking a language;
2. a language the visitor chose earlier with the picker (kept in the browser's local storage);
3. the first of the browser's languages that is supported;
4. English.

- Page text: `src/locales/<code>.json`, one flat file per language with the same keys as `en.json`.
- Legal pages: `src/content/legal/<code>/privacy.md` and `terms.md`. They use a small subset of Markdown
  (`#`/`##` headings, paragraphs, `-` lists, pipe tables, `**bold**`, `*italic*`, `[text](url)`); nothing else
  is rendered. English is the version that applies; the translated pages say so at the top.
- `npm test` fails if a language is missing a text or a placeholder, or if a translated legal page does not have
  the same sections, list items, table rows and links as the English one.

The translations were written without a native-speaker review. Have the legal pages in particular checked.

## Theme

The site is light or dark to match the browser's setting, and keeps following it. The sun/moon button in the
header overrides that; the choice is kept in the browser's local storage, and picking the browser's own theme
again clears it (`src/theme.ts`; a few lines in `index.html` apply a saved choice before the first paint).

## Adding a game

1. Put its images in `public/images/<id>/` (WebP; screenshots about 540 px wide).
2. Add its texts to **every** file in `src/locales/`.
3. Add an entry to `src/data/games.ts`.

When a game's Google Play page goes live, set `published: true` on its entry: the card's "Coming soon" label
becomes a "Get it on Google Play" button.

Company name, contact email and GitHub and LinkedIn links are in `src/config.ts`. The email also appears in the legal pages
and in the no-JavaScript note in `index.html`.

## Publishing

`.github/workflows/deploy.yml` tests, builds and deploys every push to `main` to GitHub Pages. In the repository's
**Settings → Pages**, the source must be **GitHub Actions**.

- `public/app-ads.txt` must stay: AdMob reads it from `https://xbyte-in.github.io/app-ads.txt`.
- GitHub Pages only serves files, so `scripts/postbuild.mjs` copies `index.html` to `privacy/index.html`,
  `terms/index.html` and `404.html`. Add a line there for any new page address.
