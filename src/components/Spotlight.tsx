import { Link } from 'react-router-dom'
import { articlePath, type Article } from '../content/articles.ts'
import { featureSources } from '../content/images.ts'
import { ArrowIcon } from './Icons.tsx'
import './Spotlight.css'

/** One essay across the full grid, between the reviews and the topic cards. */
export function Spotlight({ article }: { article: Article }) {
  return (
    <section className="spotlight" aria-labelledby="spotlight-title">
      {article.wide && (
        <img
          className="spotlight__image"
          {...featureSources(article.wide)}
          sizes="(min-width: 1344px) 700px, (min-width: 640px) 55vw, 100vw"
          width={1440}
          height={806}
          alt=""
          loading="lazy"
        />
      )}
      <div className="spotlight__content">
        <p className="spotlight__kicker">{article.kicker}</p>
        <h2 id="spotlight-title" className="spotlight__title">
          {article.lines.join(' ')}
        </h2>
        <p className="spotlight__deck">{article.deck}</p>
        <Link to={articlePath(article)} className="button spotlight__button" aria-describedby="spotlight-title">
          לקריאת המאמר
          <ArrowIcon />
        </Link>
      </div>
    </section>
  )
}
