import { Link } from 'react-router-dom'
import { articlePath, cardText, cardTitle, type Article, type Section } from '../content/articles.ts'
import { thumbUrl } from '../content/images.ts'
import { Byline } from './Byline.tsx'
import { DirectorsChairIllustration, LaurelIllustration, PopcornIllustration } from './Illustrations.tsx'
import './ArticleRow.css'

const fallbackArt: Record<Section, typeof PopcornIllustration> = {
  reviews: PopcornIllustration,
  opinion: DirectorsChairIllustration,
  events: LaurelIllustration,
}

interface Props {
  article: Article
  onNavigate?: () => void
}

/** Headline and thumbnail: the content item used in topic cards, listings and search. */
export function ArticleRow({ article, onNavigate }: Props) {
  const image = thumbUrl(article)
  const Fallback = fallbackArt[article.section]
  return (
    <Link to={articlePath(article)} className="article-row" onClick={onNavigate}>
      <div className="article-row__text">
        <h3>{cardTitle(article)}</h3>
        <p className="article-row__subtitle">{cardText(article)}</p>
        <Byline id={article.reviewer} />
      </div>
      {image ? (
        <span className="article-row__thumb">
          <img src={image} alt="" width={348} height={280} loading="lazy" />
        </span>
      ) : (
        <span className={`article-row__thumb article-row__thumb--art is-${article.section}`}>
          <Fallback />
        </span>
      )}
    </Link>
  )
}
