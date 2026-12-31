/**
 * Every published game. To add one: add its images under public/images/<id>/, its texts to every file in
 * src/locales/, and an entry here. The home page lists them in this order.
 */
export interface GameMode {
  /** The mode's name as shown in the game, when the game does not translate it. */
  name?: string
  /** The text holding the mode's name, when the game does. */
  nameKey?: string
  textKey: string
  color: string
}

export interface Game {
  id: string
  name: string
  icon: string
  /** The banner, for the site's dark and light theme. */
  feature: { dark: string; light: string }
  /**
   * The game's own screens, by name, in its dark and its light theme. Each exists as a picture in every language
   * (scripts/game-screens.py); the site shows the set for its language and theme. What each one shows is said in words in
   * `shot.<game id>.<name>`, for people who cannot see it and for search engines.
   */
  screenshots: { dark: string[]; light: string[] }
  /** Height of those pictures at 540 wide, so the page keeps their place while they load. */
  screenHeight: number
  genreKey: string
  taglineKey: string
  descriptionKey: string
  /** The ways to play. Leave it empty for a game with only one: the heading is then left out too. */
  modes: GameMode[]
  featureKeys: string[]
  /** The questions on the game's own page: `faq.<name>.q` and `faq.<name>.a` in every language. */
  faq: string[]
  playUrl: string
  /** Set to true once the Google Play page is live; until then the card says "Coming soon". */
  published: boolean
}

const bu = '/images/block-unblock'
const br = '/images/brainiac'
const bl = '/images/bloopsies'

export const games: Game[] = [
  {
    id: 'block-unblock',
    name: 'Block Unblock',
    icon: `${bu}/icon.webp`,
    feature: { dark: `${bu}/feature.webp`, light: `${bu}/light/feature.webp` },
    screenshots: {
      dark: ['01_home', '02_block', '03_unblock', '04_block_unblock', '05_memory', '07_stickers'],
      light: ['01_home', '02_block', '03_unblock', '04_block_unblock', '06_solved'],
    },
    screenHeight: 875,
    genreKey: 'games.genre.puzzle',
    taglineKey: 'bu.tagline',
    descriptionKey: 'bu.description',
    modes: [
      { name: 'Block', textKey: 'bu.mode.block', color: '#f2b632' },
      { name: 'UnBlock', textKey: 'bu.mode.unblock', color: '#ef3d4a' },
      { name: 'Block UnBlock', textKey: 'bu.mode.blockUnblock', color: '#9b7bf0' },
      { name: 'Memory', textKey: 'bu.mode.memory', color: '#2fc79a' },
    ],
    featureKeys: [
      'bu.feature.offline',
      'bu.feature.daily',
      'bu.feature.languages',
      'bu.feature.noAccount',
      'bu.feature.themes',
      'bu.feature.colourBlind',
    ],
    faq: ['offline', 'free', 'time', 'solvable', 'account', 'devices'],
    playUrl: 'https://play.google.com/store/apps/details?id=in.xbyte.blockunblock',
    published: false,
  },
  {
    // Pictures and br.* texts: scripts/brainiac.py.
    id: 'brainiac',
    name: 'Brainiac',
    icon: `${br}/icon.webp`,
    feature: { dark: `${br}/feature.webp`, light: `${br}/light/feature.webp` },
    screenshots: {
      dark: ['01_home', '02_question', '03_pattern', '04_order', '05_speed', '07_badges'],
      light: ['01_home', '02_question', '03_pattern', '04_order', '05_speed', '07_badges'],
    },
    screenHeight: 960,
    genreKey: 'games.genre.quiz',
    taglineKey: 'br.tagline',
    descriptionKey: 'br.description',
    modes: [
      { nameKey: 'br.mode.play.name', textKey: 'br.mode.play', color: '#6c4af0' },
      { nameKey: 'br.mode.daily.name', textKey: 'br.mode.daily', color: '#ea5b0c' },
      { nameKey: 'br.mode.puzzle.name', textKey: 'br.mode.puzzle', color: '#0e8a57' },
      { nameKey: 'br.mode.speed.name', textKey: 'br.mode.speed', color: '#9b7bf0' },
    ],
    featureKeys: [
      'br.feature.subjects',
      'br.feature.level',
      'bu.feature.offline',
      'bu.feature.languages',
      'bu.feature.noAccount',
      'bu.feature.themes',
    ],
    faq: ['offline', 'free', 'level', 'players', 'account', 'devices'],
    playUrl: 'https://play.google.com/store/apps/details?id=in.xbyte.brainiac',
    published: false,
  },
  {
    // Pictures and bl.* texts: scripts/bloopsies.py.
    id: 'bloopsies',
    name: 'Bloopsies',
    icon: `${bl}/icon.webp`,
    feature: { dark: `${bl}/feature.webp`, light: `${bl}/light/feature.webp` },
    screenshots: {
      dark: ['01_home', '02_sort', '03_asleep', '04_picture', '05_lock', '06_hard'],
      light: ['01_home', '02_sort', '03_asleep', '04_picture', '05_lock', '06_hard'],
    },
    screenHeight: 960,
    genreKey: 'games.genre.puzzle',
    taglineKey: 'bl.tagline',
    descriptionKey: 'bl.description',
    modes: [],
    featureKeys: [
      'bl.feature.levels',
      'bl.feature.sleepers',
      'bu.feature.offline',
      'bu.feature.languages',
      'bu.feature.noAccount',
      'bu.feature.themes',
    ],
    faq: ['offline', 'free', 'account', 'devices'],
    playUrl: 'https://play.google.com/store/apps/details?id=in.xbyte.bloopsies',
    published: false,
  },
]

/** The addresses of a game's screenshots in one language and theme. */
export function screenshotUrls(game: Game, locale: string, theme: 'dark' | 'light'): string[] {
  return game.screenshots[theme].map((name) => `/images/${game.id}/screens/${locale}/${theme}/${name}.webp`)
}

/** Each screen also exists in these widths (scripts/small-pictures.py). */
export const SCREEN_WIDTHS = [240, 360]

/** Every size of a screen, for an image's `srcSet`: the browser downloads only the one that fits. */
export const screenSizes = (src: string) =>
  [...SCREEN_WIDTHS.map((width) => `${src.replace(/\.webp$/, `-${width}.webp`)} ${width}w`), `${src} 540w`].join(', ')

/** The most screens the home page's hand of cards holds, unless there are more games. More than this look crowded. */
export const HERO_CARDS = 8

/**
 * The screens in the home page's hand of cards. Every game is in it: with two games each has four screens, and as
 * games are added each one gets fewer, but never none. The games take turns, so no part of the hand is one game's.
 */
export function heroScreens(list: Game[], locale: string, theme: 'dark' | 'light'): { id: string; src: string }[] {
  const each = Math.max(1, Math.floor(HERO_CARDS / list.length))
  const sets = list.map((game) => screenshotUrls(game, locale, theme).slice(0, each).map((src) => ({ id: game.id, src })))
  return Array.from({ length: each }, (_, n) => sets.flatMap((set) => set.slice(n, n + 1))).flat()
}
