import { Link } from 'react-router-dom'
import { articlePath, type Article, type Section } from '../content/articles.ts'
import { thumbUrl } from '../content/images.ts'
import { ArrowIcon } from './Icons.tsx'
import { DirectorsChairIllustration, LaurelIllustration, PopcornIllustration } from './Illustrations.tsx'
import { StarRating } from './StarRating.tsx'
import './ArticleRow.css'

const fallbackArt: Record<Section, typeof PopcornIllustration> = {
  reviews: PopcornIllustration,
  opinion: DirectorsChairIllustration,
  events: LaurelIllustration,
}

interface Props {
  article: Article
  /** Topic cards leave out the meta line. */
  showMeta?: boolean
  /** Topic cards let their larger pictures lead instead. */
  showArrow?: boolean
  onNavigate?: () => void
}

/** Headline, thumbnail, arrow: the content item used in topic cards, listings and search. */
export function ArticleRow({ article, showMeta = true, showArrow = true, onNavigate }: Props) {
  const image = thumbUrl(article)
  const Fallback = fallbackArt[article.section]
  return (
    <Link to={articlePath(article)} className="article-row" onClick={onNavigate}>
      <div className="article-row__text">
        <h3>
          {article.lines.map((line) => (
            <span key={line}>{line} </span>
          ))}
        </h3>
        {article.subtitle && <p className="article-row__subtitle">{article.subtitle}</p>}
        {article.rating && <StarRating value={article.rating} />}
        {showMeta && (
          <p className="article-row__meta">
            {article.kicker} • {article.minutes} דק׳ קריאה
          </p>
        )}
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
      {showArrow && <ArrowIcon className="article-row__arrow" />}
    </Link>
  )
}
