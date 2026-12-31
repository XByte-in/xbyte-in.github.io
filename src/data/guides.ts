/**
 * Guides: pages that answer something people search for, in every language. To add one: add an entry here, its text as
 * src/content/guides/<language>/<id>.md, and `guide.<id>.title` and `guide.<id>.summary` (for links and search results,
 * at most 160 characters) to every file in src/locales/. The page's own heading comes from its text.
 */
export interface Guide {
  id: string
  published: string
  /** The games whose pages link to it. */
  games: string[]
}

export const guides: Guide[] = [
  {
    id: 'how-to-solve-sliding-block-puzzles',
    published: '2026-12-30',
    games: ['block-unblock'],
  },
  {
    id: 'block-puzzle-tips',
    published: '2026-12-30',
    games: ['block-unblock'],
  },
  {
    id: 'sort-puzzle-tips',
    published: '2026-12-31',
    games: ['bloopsies'],
  },
  {
    id: 'offline-puzzle-games',
    published: '2026-12-30',
    games: ['block-unblock', 'brainiac', 'bloopsies'],
  },
]
