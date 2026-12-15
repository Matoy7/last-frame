import { Link } from 'react-router-dom'
import { articlePath, type Article } from '../content/articles.ts'
import { stillSources } from '../content/images.ts'
import { ReviewerProfile } from './ReviewerProfile.tsx'
import { StarRating } from './StarRating.tsx'
import './ReviewCard.css'

/**
 * The speech-bubble outlines shared by every review card: 285×479 with a deep tail that leaves room
 * for the reviewer, and 328×432 for phones, where the reviewer sits inside the card.
 */
export function ReviewCardShape() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <clipPath id="review-card-shape" clipPathUnits="objectBoundingBox">
        <path
          transform={`scale(${1 / 285} ${1 / 479})`}
          d="M16 0H269Q285 0 285 16V471Q285 479 280 479Q277 479 274 475L247 444Q239 435 228 435H16Q0 435 0 419V16Q0 0 16 0Z"
        />
      </clipPath>
      <clipPath id="review-card-shape-phone" clipPathUnits="objectBoundingBox">
        <path
          transform={`scale(${1 / 328} ${1 / 432})`}
          d="M16 0H312Q328 0 328 16V424Q328 432 321 432Q318 432 313 429L294 415Q289 412 282 412H16Q0 412 0 396V16Q0 0 16 0Z"
        />
      </clipPath>
    </svg>
  )
}

export function ReviewCard({ article, priority = false }: { article: Article; priority?: boolean }) {
  return (
    <article className="review-card">
      <Link to={articlePath(article)} className="review-card__body">
        <img
          className="review-card__still"
          {...stillSources(article.still!)}
          sizes="(min-width: 1344px) 302px, (min-width: 1024px) 23vw, (min-width: 640px) 28vw, 88vw"
          width={1128}
          height={1728}
          alt=""
          fetchPriority={priority ? 'high' : undefined}
        />
        <div className="review-card__content">
          <h2 className="review-card__title">
            {article.lines.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </h2>
          {article.rating && <StarRating value={article.rating} />}
          <p className="review-card__meta">
            <span>{article.kicker}</span>
            <span aria-hidden="true">•</span>
            <span>{article.minutes} דק׳ קריאה</span>
          </p>
        </div>
      </Link>
      <ReviewerProfile id={article.reviewer} className="review-card__reviewer" />
    </article>
  )
}
