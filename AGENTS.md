# XByte website: instructions for AI agents

The company website at <https://xbyte-in.github.io/>, built with React, Vite and TypeScript and hosted on GitHub
Pages. It presents XByte, lists every published game, and holds the privacy policy and the
terms of use. [README.md](README.md) explains how each part works, and has the owner's TODO list and the go-live
steps. Read it before changing anything.

The owner is not a web developer. Do every step yourself, explain results in plain words, and never leave a
change half done.

## Commands

| Goal | Command |
|---|---|
| Install once | `npm install` |
| Local server at <http://localhost:5173> | `npm run dev` |
| Tests | `npm test` |
| Production build (what gets published) | `npm run build` |
| Serve the production build at <http://localhost:4173> | `npm run preview` |

## A change is finished only when all of this is true

Go through this list for every change and say in your report that you did. Each line is here because it was
missed once.

1. **Every language.** Any text a visitor can read is in all 18 files in `src/locales/`, and any change to a
   legal page is made in all 18 folders in `src/content/legal/`. English is written first and is the version
   that applies. The guides (`src/content/guides/`) too are in all 18 languages, at the owner's request (31 December 2026). `npm test` fails when a language is missing a text, a placeholder, or a section of a legal page.
2. **Pictures follow the language.** A picture that shows the game's screen exists in every language
   (`scripts/game-screens.py`). Never show an English game screen on a page in another language.
3. **Pictures follow the theme.** Anything that exists in a dark and a light version is put in the page twice,
   with the classes `only-dark` and `only-light`, and the stylesheet shows the right one. A new picture of the
   game, a banner or a logo needs both versions.
4. **Both themes, both directions, every width.** Look at the change in a real browser: light and dark, a phone
   width (360 px) and a desktop width, English, a long-worded language (German), a right-to-left one (Arabic)
   and a CJK one (Japanese). Layout uses logical CSS properties (`margin-inline`, `inset-inline-start`), never
   `left`/`right`.
5. **Search engines.** A new page address is added to `ROUTES` and `parsePath` in `src/paths.ts`, so the build
   writes it in every language with its own title, description, canonical address and language links
   (`src/seo.ts`). Check the built page with `npm run build` and `npm run preview`: the dev server does not
   produce that HTML. The browser console must show no errors on a built page.
6. **Privacy policy stays true.** The site has no ads. Google Analytics (the owner's decision of 30 December 2026)
   loads only after the visitor chooses "Accept"; before that there are no cookies and no request to another company's
   server. Keep it that way: never put Google's tag or a Tag Manager snippet in `index.html`. If a change stores
   anything in the browser, contacts another server or collects anything, update the "This website" section of the
   privacy policy in all 18 languages in the same change, and make it wait for consent if the law asks for that. Do
   not add other analytics, ads, fonts or scripts loaded from elsewhere without the owner asking for it.
7. **Tests and build pass.** `npm test` and `npm run build` both succeed. Add or update a test with every change
   in behaviour.
8. **Documents agree.** If the change alters how something works, update `README.md`; if it finishes or adds an
   owner task, update the TODO and GOOD TO HAVE lists there. Do not leave a step for the owner without writing
   it in the README's TODO.

## Order of work

1. Make the change and go through the list above.
2. Commit on `main` locally. Commit messages: one plain summary line, then what changed and why.
3. Show it to the owner on the local server and wait.
4. **Publish only when the owner says so.** Publishing is `git push origin main`: the workflow in
   `.github/workflows/deploy.yml` tests, builds and deploys. A push to `main` is live within minutes, so never
   push an unfinished or unreviewed change there.
5. After every publish, check the live site and report what you checked: the workflow succeeded, the home page
   and one legal page in two languages load without console errors, and these still answer:
   `/app-ads.txt`, `/sitemap.xml`, `/robots.txt`. If pages were added or changed, run `node scripts/indexnow.mjs`
   to tell Bing.

## Things that must not break

- **`public/app-ads.txt`** must stay and keep its content. AdMob reads it from the site's root to allow ads in
  the games. Losing it costs ad revenue.
- **The `google-site-verification` tag in `index.html`** proves ownership to Google Search Console. Keep it.
- **GitHub Pages source is "GitHub Actions".** It is a repository setting only an admin can change. If it is ever
  "Deploy from a branch", a push to `main` shows a blank site: stop and tell the owner.
- **Page addresses are permanent.** Search engines and the game link to `/privacy/`, `/terms/` and the language
  addresses. Do not rename them; if one must move, leave a page at the old address that sends visitors on.
- **This repository is public.** Never commit a password, key, token or private file. The game's repository is
  private because it holds the signing key: copy only pictures and text from it, never anything from `signing/`
  or any `keystore` file.
- **Personal details.** The site offers LinkedIn as the only contact, at the owner's request (30 December 2026).
  Do not show the email address (`showEmail` in `src/config.ts`) unless the owner asks. It stays
  in the privacy policy and terms, because Google Play requires it there. The owner
  had the link to the GitHub account taken off the site (29 December 2026): do not put it back. Do not add
  a phone number, a postal address or anything else personal unless the owner gives it for that purpose.

## When the game changes

The game project (Block Unblock, a private Unity repository) is the source for the site's game content. After a
release that changes how the game looks, what it does, its languages or what data it handles:

- **Look:** rerun the game's screenshot capture, then `python3 scripts/game-screens.py <game project>` and
  `python3 scripts/small-pictures.py` (the small copies phones download; needed after `brainiac.py` and `logo.py` too).
- **Features or modes:** update the `bu.*` texts in all 18 languages, from the game's `StoreListing/text/` files.
- **Data, ads or permissions:** update the privacy policy here in all 18 languages, with a new effective date.
- **Languages:** the list in `src/i18n/locales.ts` must match the game's `Languages.cs`, with the same matching
  rules. A new language needs its locale file, legal pages and screenshots.
- **Brainiac** (its own private repository): its pictures and `br.*` texts come from the game's `StoreListing/` through
  `python3 scripts/brainiac.py <brainiac project>`; never edit them here. What it does differently with data is in the
  "Brainiac" section of the privacy policy.
- **Bloopsies** (its own private repository): the same way, `bl.*` texts and pictures through
  `python3 scripts/bloopsies.py <bloopsies project>`.
- **Store page live:** set `published: true` for the game in `src/data/games.ts`.

## Wording rules

- General-audience products, ages 13 and up. Never "for kids" or "children" wording.
- Claim only what is true of XByte and its games: no invented clients, numbers, awards or offices.
- Translations are written without a native-speaker review. Say so when you add new ones.

## Checking a page without a visible browser

Chrome can run without a window for screenshots and click tests. Three things to know:

- It never makes a window narrower than 500 px. For a phone width, load the page inside a 360 px wide frame from
  a page on the same address, or control Chrome through its remote-debugging port and set the size there.
- To test a theme, set `prefers-color-scheme` through the remote-debugging port (`Emulation.setEmulatedMedia`);
  command-line flags do not do it reliably.
- A click made from a script on the page does not count as a real click (no pop-up, no clipboard). Send a real
  mouse event through the remote-debugging port, and scroll the button into view without animation first.

It cannot show the browser's tab bar, so the tab icon has to be checked by the owner.
