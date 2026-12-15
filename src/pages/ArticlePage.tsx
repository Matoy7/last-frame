import { Link, useParams } from 'react-router-dom'
import { ArticleRow } from '../components/ArticleRow.tsx'
import { ReviewerProfile } from '../components/ReviewerProfile.tsx'
import { StarRating } from '../components/StarRating.tsx'
import { articles, findArticle, type Section } from '../content/articles.ts'
import { featureSources, stillSources, thumbUrl } from '../content/images.ts'
import { NotFoundPage } from './NotFoundPage.tsx'
import './pages.css'

const sectionLink: Record<Section, { path: string; label: string }> = {
  reviews: { path: '/reviews', label: 'ביקורות' },
  lists: { path: '/lists', label: 'רשימות מומלצות' },
  festivals: { path: '/festivals', label: 'פסטיבלים' },
  opinion: { path: '/articles', label: 'מאמרים' },
}

export function ArticlePage() {
  const article = findArticle(useParams().slug)
  if (!article) return <NotFoundPage />

  const image = article.still
    ? stillSources(article.still)
    : article.wide
      ? featureSources(article.wide)
      : { src: thumbUrl(article) }
  const related = articles.filter((a) => a.section === article.section && a !== article).slice(0, 3)
  const section = sectionLink[article.section]

  return (
    <div className="inner-page">
      <article className={`article${image.src ? '' : ' article--text'}`}>
        <header className="article__header">
          <p className="article__meta">
            <Link to={section.path}>{section.label}</Link>
            <span>
              {article.kicker} • {article.minutes} דק׳ קריאה
            </span>
          </p>
          <h1 className="article__title">{article.lines.join(' ')}</h1>
          {article.rating && <StarRating value={article.rating} className="article__stars" />}
          <ReviewerProfile id={article.reviewer} className="article__reviewer" />
        </header>
        {image.src && (
          <img className={`article__image${article.still ? ' article__image--still' : ''}`} {...image} sizes="(min-width: 640px) 40vw, 100vw" alt="" />
        )}
        <div className="prose article__body">
          {article.body.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
          <p className="article__sample">תוכן לדוגמה: הטקסט, הדירוג ושם הכותב נכתבו להמחשת העיצוב.</p>
        </div>
      </article>
      {related.length > 0 && (
        <section aria-labelledby="related-title">
          <h2 id="related-title" className="section-title inner-page__subtitle">
            עוד באותו נושא
          </h2>
          <ul className="listing">
            {related.map((a) => (
              <li key={a.slug}>
                <ArticleRow article={a} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
