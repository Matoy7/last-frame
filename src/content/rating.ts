import type { Article } from './articles.ts'

export type Rating = 0.5 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 4.5 | 5

/** As published. Leave a score out when it was not collected: it is shown as missing and not counted. */
export interface Scores {
  /** Out of 10. */
  imdb?: number
  /** The average critics rating out of 10, not the Tomatometer. */
  rottenTomatoes?: number
  /** Out of 100. */
  metacritic?: number
  /** Out of 5. */
  letterboxd?: number
}

export const scoreSources = [
  { id: 'imdb', name: 'IMDb', outOf: 10 },
  { id: 'rottenTomatoes', name: 'Rotten Tomatoes, ממוצע המבקרים', outOf: 10 },
  { id: 'metacritic', name: 'Metacritic', outOf: 100 },
  { id: 'letterboxd', name: 'Letterboxd', outOf: 5 },
] as const satisfies readonly { id: keyof Scores; name: string; outOf: number }[]

/** Each score on a scale of 5 stars, averaged with equal weight and rounded to the nearest half. */
export function starsFrom(scores: Scores): Rating | undefined {
  const values = scoreSources.flatMap(({ id, outOf }) => (scores[id] === undefined ? [] : [(scores[id] / outOf) * 5]))
  if (!values.length) return undefined
  const average = values.reduce((sum, v) => sum + v, 0) / values.length
  // The small term undoes floating point: an average of exactly 3.75 must round up.
  return (Math.round(average * 2 + 1e-9) / 2) as Rating
}

export const articleRating = (a: Article) => (a.scores ? starsFrom(a.scores) : a.rating)
