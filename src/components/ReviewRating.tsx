import type { Article } from '../content/articles.ts'
import { reviewStars, type Rating } from '../content/rating.ts'
import { StarRating } from './StarRating.tsx'
import './ReviewRating.css'

/** The blended outside rating at the top of a review. Reviews only, and only when both scores were verified. */
export function ReviewRating({ article }: { article: Article }) {
  const stars = reviewStars(article)
  const source = article.externalRating
  if (stars === undefined || !source) return null
  return (
    <section className="review-rating" aria-label="דירוג משוקלל ממקורות חיצוניים">
      <span aria-hidden="true">
        <StarRating value={stars as Rating} className="review-rating__stars" />
      </span>
      <p className="review-rating__value">{stars} מתוך 5</p>
      <p className="review-rating__note">
        שקלול של ציון המשתמשים באתר <a href={source.imdb.url} target="_blank" rel="noopener noreferrer">IMDb</a> וציון המבקרים באתר{' '}
        <a href={source.rottenTomatoes.url} target="_blank" rel="noopener noreferrer">Rotten Tomatoes</a>. זה אינו ציון של הפריים האחרון.
      </p>
    </section>
  )
}
