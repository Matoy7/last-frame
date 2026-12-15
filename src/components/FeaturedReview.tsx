import { Link } from 'react-router-dom'
import { articlePath, type Article } from '../content/articles.ts'
import { stillSources } from '../content/images.ts'
import './FeaturedReview.css'

/** The lead review on phones: one picture, its label and the headline. The whole card is the link. */
export function FeaturedReview({ article }: { article: Article }) {
  const [film, ...verdict] = article.lines
  return (
    <article>
      <Link to={articlePath(article)} className="featured-review">
        <img
          {...stillSources(article.still!)}
          sizes="100vw"
          width={1128}
          height={1728}
          alt=""
          fetchPriority="high"
          style={{ objectPosition: article.focus }}
        />
        <div className="featured-review__content">
          <p>{article.kicker}</p>
          <h2>
            <span>{film} </span>
            {verdict.join(' ')}
          </h2>
        </div>
      </Link>
    </article>
  )
}
