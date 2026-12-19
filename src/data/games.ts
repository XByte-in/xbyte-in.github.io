/**
 * Every published game. To add one: add its images under public/images/<id>/, its texts to every file in
 * src/locales/, and an entry here. The home page lists them in this order.
 */
export interface GameMode {
  /** The mode's name as shown in the game; not translated. */
  name: string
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
]

/** The addresses of a game's screenshots in one language and theme. */
export function screenshotUrls(game: Game, locale: string, theme: 'dark' | 'light'): string[] {
  return game.screenshots[theme].map((name) => `/images/${game.id}/screens/${locale}/${theme}/${name}.webp`)
}
