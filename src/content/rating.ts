export type Rating = 0.5 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 4.5 | 5

/**
 * The stars on a review are not our own score. They blend two outside scores for the same film:
 * the IMDb user rating (out of 10) and the Rotten Tomatoes Tomatometer, the critics and not the audience (percent).
 * Weights: 55% Rotten Tomatoes, 45% IMDb. Each is first moved to a scale of 5 (Tomatometer / 20, IMDb / 2),
 * and only the blended result is rounded, to the nearest half star, a tie going up.
 */
export const weights = { rottenTomatoes: 55, imdb: 45 } as const

/** What was collected for one film. Everything here is as read from the two sites on the day in `checked`. */
export interface ExternalRating {
  /** The film as the two sites list it: original title, year, director, and the IMDb title id. */
  film: { title: string; year: number; director: string; imdbId: string }
  /** IMDb user rating, out of 10, one decimal. */
  imdb: { score: number; url: string }
  /** Rotten Tomatoes Tomatometer, a whole percent. Not the audience score. */
  rottenTomatoes: { tomatometer: number; url: string }
  /** The day both scores were read, YYYY-MM-DD. */
  checked: string
}

/** Whole numbers all the way, so a score of exactly 3.75 rounds up and nothing depends on floating point. */
export function blendedStars(r: Pick<ExternalRating, 'imdb' | 'rottenTomatoes'>): number {
  const tenths = Math.round(r.imdb.score * 10)
  // Half stars x 1000: (Tomatometer / 20 x 55% + IMDb / 2 x 45%) x 2 x 1000.
  const thousandths = weights.rottenTomatoes * r.rottenTomatoes.tomatometer + weights.imdb * tenths
  return Math.floor((thousandths + 500) / 1000) / 2
}

/** Stars for a review, or nothing when it has no verified pair of scores. Only reviews are ever rated. */
export function reviewStars(a: { section: string; externalRating?: ExternalRating }): number | undefined {
  return a.section === 'reviews' && a.externalRating ? blendedStars(a.externalRating) : undefined
}
