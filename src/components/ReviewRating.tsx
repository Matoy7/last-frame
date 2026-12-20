import type { Article } from '../content/articles.ts'
import { reviewStars } from '../content/rating.ts'
import { StarRating } from './StarRating.tsx'
import './ReviewRating.css'

/** The magazine's stars at the top of a review. Reviews only, and only when the review has a score. */
export function ReviewRating({ article }: { article: Article }) {
  const stars = reviewStars(article)
  if (stars === undefined) return null
  return (
    <section className="review-rating" aria-label="דירוג">
      <StarRating value={stars} className="review-rating__stars" />
    </section>
  )
}
