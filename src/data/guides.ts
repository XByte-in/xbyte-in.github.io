import { FALLBACK } from '../i18n/locales'

/**
 * Guides: pages that answer something people search for. They are in English only (the owner's decision of 30 December
 * 2026), so they have one address each, and links to them are shown on the English pages only. To add one: add an
 * entry here and its text as src/content/guides/en/<id>.md. A guide that finds readers can be translated later.
 */
export interface Guide {
  id: string
  /** For links; the page's own heading and title come from its text. */
  title: string
  /** For links and for search results, at most 160 characters. */
  summary: string
  published: string
  /** The games whose pages link to it. */
  games: string[]
}

export const guides: Guide[] = [
  {
    id: 'how-to-solve-sliding-block-puzzles',
    title: 'How to solve sliding block puzzles',
    summary: 'Work backwards from the exit: a simple method for solving sliding block puzzles, tips that save moves, and what to do when you are stuck.',
    published: '2026-12-30',
    games: ['block-unblock'],
  },
  {
    id: 'block-puzzle-tips',
    title: 'Block puzzle tips for a higher score',
    summary: 'How to score higher in block puzzle games: keep room for big pieces, avoid single holes, clear several lines at once and build combos.',
    published: '2026-12-30',
    games: ['block-unblock'],
  },
  {
    id: 'offline-puzzle-games',
    title: 'How to choose an offline puzzle game',
    summary: 'How to check that a puzzle game really works without Wi-Fi or mobile data, what to look for, and which kind of puzzle suits you.',
    published: '2026-12-30',
    games: ['block-unblock', 'brainiac'],
  },
]

/** The language the guides are in. */
export const GUIDE_LOCALE = FALLBACK
