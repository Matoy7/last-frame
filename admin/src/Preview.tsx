import { useEffect } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { ArticleBody } from '../../src/components/ArticleBody.tsx'
import { ArticleIntro } from '../../src/components/ArticleIntro.tsx'
import { ArticlePhoto } from '../../src/components/ArticlePhoto.tsx'
import { ArticleScore } from '../../src/pages/ArticlePage.tsx'
import type { Article } from '../../src/content/articles.ts'
import { awaitsPicture, heroPhoto } from '../../src/content/images.ts'

/** The article as it will look on the site, built from the site's own components. */
export function Preview({ article, onClose }: { article: Article; onClose: () => void }) {
  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', close)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', close)
      document.body.style.overflow = ''
    }
  }, [onClose])
  return (
    <div className="preview" role="dialog" aria-modal="true" aria-label="תצוגה מקדימה">
      <div className="preview__bar">
        <strong>תצוגה מקדימה</strong>
        <span className="muted">כך הכתבה תיראה באתר</span>
        <button className="btn btn--primary" onClick={onClose} autoFocus>
          סגירה
        </button>
      </div>
      <div className="preview__page">
        <MemoryRouter>
          <div className="page">
            <main>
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
                </article>
              </div>
            </main>
          </div>
        </MemoryRouter>
      </div>
    </div>
  )
}
