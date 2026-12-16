import { useParams } from 'react-router-dom'
import { ArticleBody } from '../components/ArticleBody.tsx'
import { ArticleIntro } from '../components/ArticleIntro.tsx'
import { ArticlePhoto } from '../components/ArticlePhoto.tsx'
import { Comments } from '../components/Comments.tsx'
import { ReviewSources } from '../components/ReviewSources.tsx'
import { findArticle } from '../content/articles.ts'
import { heroPhoto } from '../content/images.ts'
import { NotFoundPage } from './NotFoundPage.tsx'
import './ArticlePage.css'

/** The template behind every article. Everything on it comes from src/content/articles.ts. */
export function ArticlePage() {
  const article = findArticle(useParams().slug)
  if (!article) return <NotFoundPage />

  return (
    <div className="article-page">
      <article>
        <ArticlePhoto hero {...heroPhoto(article)} focus={article.focus} sizes="100vw" />
        <ArticleIntro article={article} />
        <ArticleBody blocks={article.body} />
        {article.scores ? (
          <ReviewSources article={article} />
        ) : (
          <p className="article-page__sample">תוכן לדוגמה: הטקסט, הדירוג ושם הכותב נכתבו להמחשת העיצוב.</p>
        )}
      </article>
      <Comments key={article.slug} article={article} />
    </div>
  )
}
