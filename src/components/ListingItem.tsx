import { Link } from 'react-router-dom'
import { articlePath, cardTitle, type Article } from '../content/articles.ts'
import { awaitsPicture, listingPhoto } from '../content/images.ts'
import { Byline } from './Byline.tsx'
import './ListingItem.css'

/** One article on a listing page: a large picture beside its title, summary and writer. */
export function ListingItem({ article, priority = false }: { article: Article; priority?: boolean }) {
  return (
    <Link to={articlePath(article)} className="listing-item">
      <div className="listing-item__text">
        <h2>{cardTitle(article)}</h2>
        <p className="listing-item__summary">{article.summary}</p>
        <Byline id={article.reviewer} />
      </div>
      <div className={`listing-item__picture${awaitsPicture(article) ? ' empty-picture' : ''}`}>
        {!awaitsPicture(article) && (
          <img
            {...listingPhoto(article)}
            sizes="(min-width: 1344px) 240px, (min-width: 1024px) 20vw, (min-width: 640px) 40vw, 100vw"
            alt=""
            loading={priority ? undefined : 'lazy'}
            style={{ objectPosition: article.focus }}
          />
        )}
      </div>
    </Link>
  )
}
