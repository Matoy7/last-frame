import { Link } from 'react-router-dom'
import { articlePath, type Article } from '../content/articles.ts'
import { stillSources } from '../content/images.ts'
import { ArrowIcon } from './Icons.tsx'
import { ReviewerProfile } from './ReviewerProfile.tsx'
import { StarRating } from './StarRating.tsx'
import './FeaturedReview.css'

/** The lead review on phones: the desktop review card, opened up with a deck and a button. */
export function FeaturedReview({ article }: { article: Article }) {
  const [film, ...verdict] = article.lines
  return (
    <article className="featured-review">
      <div className="featured-review__card">
        <div className="featured-review__picture">
          <img
            {...stillSources(article.still!)}
            sizes="100vw"
            width={1128}
            height={1728}
            alt=""
            fetchPriority="high"
            style={{ objectPosition: article.focus }}
          />
        </div>
        <div className="featured-review__content">
          <div className="featured-review__label">
            <p>{article.kicker}</p>
            {article.rating && <StarRating value={article.rating} />}
          </div>
          <h2 id="featured-review-title">
            <span>{film} </span>
            {verdict.join(' ')}
          </h2>
          <p className="featured-review__deck">{article.deck}</p>
          <Link to={articlePath(article)} className="button featured-review__button" aria-describedby="featured-review-title">
            לקריאת הביקורת
            <ArrowIcon />
          </Link>
        </div>
      </div>
      <ReviewerProfile id={article.reviewer} className="featured-review__reviewer" />
    </article>
  )
}
