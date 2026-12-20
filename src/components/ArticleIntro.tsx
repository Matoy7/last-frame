import { Link } from 'react-router-dom'
import { articleTitle, sectionPath, type Article } from '../content/articles.ts'
import { link } from '../content/site.ts'
import { CalendarIcon, ClockIcon } from './Icons.tsx'
import { ReviewerProfile } from './ReviewerProfile.tsx'
import { ReviewRating } from './ReviewRating.tsx'
import './ArticleIntro.css'

const formatDate = new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export function ArticleIntro({ article }: { article: Article }) {
  return (
    <header className="article-intro">
      <nav className="article-intro__trail" aria-label="מיקום באתר">
        <ol>
          {[link(sectionPath[article.section])].map((page) => (
            <li key={page.path}>
              <Link to={page.path}>{page.label}</Link>
            </li>
          ))}
        </ol>
      </nav>
      <h1 className="article-intro__title">{articleTitle(article)}</h1>
      <ReviewRating article={article} />
      <p className="article-intro__deck">{article.deck}</p>
      <div className="article-intro__meta">
        <ReviewerProfile id={article.reviewer} />
        <p>
          <CalendarIcon />
          <time dateTime={article.date}>{formatDate.format(new Date(article.date))}</time>
        </p>
        <p>
          <ClockIcon />
          {article.minutes === 1 ? 'דקת קריאה' : `${article.minutes} דקות קריאה`}
        </p>
      </div>
    </header>
  )
}
