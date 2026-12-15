import { Link } from 'react-router-dom'
import { articlePath, type Article } from '../content/articles.ts'
import { thumbUrl } from '../content/images.ts'
import { ArrowIcon } from './Icons.tsx'
import { PopcornIllustration } from './Illustrations.tsx'
import { StarRating } from './StarRating.tsx'
import './LatestReviews.css'

/** New reviews on phones: one open, picture-led row for each film. */
export function LatestReviews({ articles, path }: { articles: Article[]; path: string }) {
  return (
    <section className="latest" aria-labelledby="latest-title">
      <div className="latest__header">
        <PopcornIllustration className="latest__art" />
        <h2 id="latest-title">ביקורות חדשות</h2>
        <Link to={path} className="latest__all">
          לכל הביקורות
          <ArrowIcon />
        </Link>
      </div>
      <ul>
        {articles.map((a) => {
          // The first line names the film and ends with a dash; the rest is the verdict.
          const [film, ...verdict] = a.lines
          return (
            <li key={a.slug}>
              <Link to={articlePath(a)} className="latest__row">
                <div className="latest__text">
                  <h3>{film.replace(/\s*–$/, '')}</h3>
                  <p>{verdict.join(' ')}</p>
                  {a.rating && <StarRating value={a.rating} />}
                </div>
                <img src={thumbUrl(a)} alt="" width={348} height={280} loading="lazy" />
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
