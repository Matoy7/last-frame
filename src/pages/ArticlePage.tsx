import { useParams } from 'react-router-dom'
import { ArticleBody } from '../components/ArticleBody.tsx'
import { ArticleIntro } from '../components/ArticleIntro.tsx'
import { ArticlePhoto } from '../components/ArticlePhoto.tsx'
import { Comments } from '../components/Comments.tsx'
import { findArticle, isSample } from '../content/articles.ts'
import { awaitsPicture, heroPhoto } from '../content/images.ts'
import { StarRating } from '../components/StarRating.tsx'
import type { Rating } from '../content/rating.ts'
import { NotFoundPage } from './NotFoundPage.tsx'
import './ArticlePage.css'

/** The critic's score closes the review, and appears nowhere else. */
export function ArticleScore({ score }: { score: number }) {
  return (
    <section className="article-page__score" aria-label="הציון">
      <p className="article-page__score-label">הציון שלנו</p>
      <StarRating value={score as Rating} className="article-page__stars" />
      <p className="article-page__score-value">{score} מתוך 5</p>
    </section>
  )
}

/** The template behind every article. Everything on it comes from src/content/articles.ts. */
export function ArticlePage() {
  const article = findArticle(useParams().slug)
  if (!article) return <NotFoundPage />

  return (
    <div className="article-page">
      <article>
        {awaitsPicture(article) ? (
          <div className="article-photo article-photo--hero">
            <div className="article-photo__empty empty-picture" />
          </div>
        ) : (
          <ArticlePhoto hero {...heroPhoto(article)} focus={article.focus} sizes="100vw" />
        )}
        <ArticleIntro article={article} />
        <ArticleBody blocks={article.body} />
        {article.score && <ArticleScore score={article.score} />}
        {isSample(article) && (
          <p className="article-page__sample">תוכן לדוגמה: הטקסט, הדירוג ושם הכותב נכתבו להמחשת העיצוב.</p>
        )}
      </article>
      <Comments key={article.slug} article={article} />
    </div>
  )
}
