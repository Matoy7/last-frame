export type Rating = 0.5 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 4.5 | 5

/**
 * The stars on a review are the magazine's own score, set by the editors from what the review says.
 * Stored as `score` in the review file: 0.5 to 5, whole or half stars only. Only reviews show it.
 */
export const isRating = (n: unknown): n is Rating => typeof n === 'number' && n >= 0.5 && n <= 5 && Number.isInteger(n * 2)

/** Stars for a review, or nothing when it has no score. Articles that are not reviews never show stars. */
export function reviewStars(a: { section: string; score?: number }): Rating | undefined {
  return a.section === 'reviews' && isRating(a.score) ? a.score : undefined
}
