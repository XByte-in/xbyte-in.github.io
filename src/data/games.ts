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
   * (scripts/game-screens.py); the site shows the set for its language and theme.
   */
  screenshots: { dark: string[]; light: string[] }
  /** Height of those pictures at 540 wide, so the page keeps their place while they load. */
  screenHeight: number
  genreKey: string
  taglineKey: string
  descriptionKey: string
  modes: GameMode[]
  featureKeys: string[]
  playUrl: string
  /** Set to true once the Google Play page is live; until then the card says "Coming soon". */
  published: boolean
}

const bu = '/images/block-unblock'
const br = '/images/brainiac'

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
    playUrl: 'https://play.google.com/store/apps/details?id=in.xbyte.brainiac',
    published: false,
  },
]

/** The addresses of a game's screenshots in one language and theme. */
export function screenshotUrls(game: Game, locale: string, theme: 'dark' | 'light'): string[] {
  return game.screenshots[theme].map((name) => `/images/${game.id}/screens/${locale}/${theme}/${name}.webp`)
}
