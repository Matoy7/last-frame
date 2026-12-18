import { Link } from 'react-router-dom'
import { articlePath, type Article } from '../content/articles.ts'
import { featureSources, stillSources } from '../content/images.ts'
import { ReviewerProfile } from './ReviewerProfile.tsx'
import './ReviewCard.css'

/** The speech-bubble outline shared by every review card, drawn on the 285×431 card of the design. */
export function ReviewCardShape() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <clipPath id="review-card-shape" clipPathUnits="objectBoundingBox">
        <path
          transform={`scale(${1 / 285} ${1 / 431})`}
          d="M16 0H269Q285 0 285 16V423Q285 431 280 431Q277 431 274 427L247 396Q239 387 228 387H16Q0 387 0 371V16Q0 0 16 0Z"
        />
      </clipPath>
    </svg>
  )
}

export function ReviewCard({ article, priority = false }: { article: Article; priority?: boolean }) {
  const isAvengers = article.slug === 'avengers-doomsday'

  return (
    <article className="review-card">
      <Link to={articlePath(article)} className="review-card__body">
        {isAvengers ? (
          <picture>
            <source
              media="(max-width: 639px)"
              srcSet={stillSources('avengers-doomsday').srcSet}
              sizes="76vw"
            />
            <img
              className="review-card__still"
              {...featureSources('avengers-doomsday')}
              sizes="(min-width: 1344px) 302px, (min-width: 1024px) 23vw, (min-width: 640px) 28vw, 76vw"
              width={1400}
              height={625}
              alt=""
              fetchPriority={priority ? 'high' : undefined}
            />
          </picture>
        ) : article.still || article.wide ? (
          <img
            className="review-card__still"
            {...(article.still ? stillSources(article.still) : featureSources(article.wide!))}
            sizes="(min-width: 1344px) 302px, (min-width: 1024px) 23vw, (min-width: 640px) 28vw, 76vw"
            width={article.still ? 1128 : 1400}
            height={article.still ? 1728 : 625}
            alt=""
            fetchPriority={priority ? 'high' : undefined}
          />
        ) : (
          <div className="review-card__still empty-picture" />
        )}
        <div className="review-card__content">
          <h2 className="review-card__title">
            {article.lines.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </h2>
          {article.subtitle && <p className="review-card__subtitle">{article.subtitle}</p>}
        </div>
      </Link>
      <ReviewerProfile id={article.reviewer} className="review-card__reviewer" />
    </article>
  )
}
