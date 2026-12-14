export type Stars = 1 | 2 | 3

const KEY = 'pf-stars'

export function readStars(): Stars {
  try {
    const saved = Number(localStorage.getItem(KEY))
    if (saved === 2 || saved === 3) return saved
  } catch {
    /* private mode */
  }
  return 1
}

export function writeStars(stars: Stars) {
  try {
    localStorage.setItem(KEY, String(stars))
  } catch {
    /* private mode */
  }
}
