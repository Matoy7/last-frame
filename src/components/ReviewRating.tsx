import type { Article } from '../content/articles.ts'
import { reviewStars } from '../content/rating.ts'
import { StarRating } from './StarRating.tsx'
import './ReviewRating.css'

/** The magazine's stars at the top of a review. Reviews only, and only when the review has a score. */
export function ReviewRating({ article }: { article: Article }) {
  const stars = reviewStars(article)
  if (stars === undefined) return null
  return (
    <section className="review-rating" aria-label="דירוג מערכתי לפי הביקורת">
      <span aria-hidden="true">
        <StarRating value={stars} className="review-rating__stars" />
      </span>
      <p className="review-rating__value">{stars} מתוך 5</p>
      <p className="review-rating__label">דירוג מערכתי לפי הביקורת</p>
    </section>
  )
}
