import { Link } from 'react-router-dom'
import { articlePath, articleTitle, type Article } from '../content/articles.ts'
import { stillSources } from '../content/images.ts'
import { Byline } from './Byline.tsx'
import './FeaturedReview.css'

/** A lead review on phones: one picture, its label and the headline. The whole card is the link. */
export function FeaturedReview({ article, priority }: { article: Article; priority?: boolean }) {
  return (
    <article>
      <Link to={articlePath(article)} className="featured-review">
        {article.still ? (
          <img
            {...stillSources(article.still)}
            sizes="100vw"
            width={1128}
            height={1728}
            alt=""
            fetchPriority={priority ? 'high' : 'low'}
            style={{ objectPosition: article.focus }}
          />
        ) : (
          <div className="featured-review__empty empty-picture" />
        )}
        <div className="featured-review__content">
          <p className="featured-review__label">{article.kicker}</p>
          <h2>{articleTitle(article)}</h2>
          {article.subtitle && <p className="featured-review__subtitle">{article.subtitle}</p>}
          <Byline id={article.reviewer} large />
        </div>
      </Link>
    </article>
  )
}
