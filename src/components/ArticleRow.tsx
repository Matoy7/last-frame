import { Link } from 'react-router-dom'
import { articlePath, cardText, cardTitle, type Article, type Section } from '../content/articles.ts'
import { thumbUrl } from '../content/images.ts'
import { Byline } from './Byline.tsx'
import { DirectorsChairIllustration, LaurelIllustration } from './Illustrations.tsx'
import './ArticleRow.css'

/** Reviews wait for their own picture instead. */
const fallbackArt: Record<Exclude<Section, 'reviews'>, typeof LaurelIllustration> = {
  opinion: DirectorsChairIllustration,
  events: LaurelIllustration,
}

interface Props {
  article: Article
  /** Search has room for the summary. The topic cards keep their short line. */
  summary?: boolean
  onNavigate?: () => void
}

/** Headline and thumbnail: the content item used in topic cards and search. */
export function ArticleRow({ article, summary = false, onNavigate }: Props) {
  const image = thumbUrl(article)
  const Fallback = article.section === 'reviews' ? undefined : fallbackArt[article.section]
  return (
    <Link to={articlePath(article)} className={`article-row${summary ? ' article-row--summary' : ''}`} onClick={onNavigate}>
      <div className="article-row__text">
        <h3>{cardTitle(article)}</h3>
        <p className="article-row__subtitle">{summary ? article.summary : cardText(article)}</p>
        <Byline id={article.reviewer} />
      </div>
      {image ? (
        <span className="article-row__thumb">
          <img src={image} alt="" width={348} height={280} loading="lazy" />
        </span>
      ) : (
        <span className={`article-row__thumb ${Fallback ? `article-row__thumb--art is-${article.section}` : 'empty-picture'}`}>
          {Fallback && <Fallback />}
        </span>
      )}
    </Link>
  )
}
