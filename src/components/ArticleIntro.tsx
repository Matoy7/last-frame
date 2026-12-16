import { Link } from 'react-router-dom'
import { articleTitle, sectionPath, type Article } from '../content/articles.ts'
import { articleRating } from '../content/rating.ts'
import { link } from '../content/site.ts'
import { CalendarIcon, ClockIcon } from './Icons.tsx'
import { ReviewerProfile } from './ReviewerProfile.tsx'
import { StarRating } from './StarRating.tsx'
import './ArticleIntro.css'

const formatDate = new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export function ArticleIntro({ article }: { article: Article }) {
  const rating = articleRating(article)
  const category = article.categories?.[0]
  const trail = [sectionPath[article.section], ...(category ? [`/${category}`] : [])].map(link)
  return (
    <header className="article-intro">
      <nav className="article-intro__trail" aria-label="מיקום באתר">
        <ol>
          {trail.map((page) => (
            <li key={page.path}>
              <Link to={page.path}>{page.label}</Link>
            </li>
          ))}
        </ol>
      </nav>
      <h1 className="article-intro__title">{articleTitle(article)}</h1>
      {article.subtitle && <p className="article-intro__subtitle">{article.subtitle}</p>}
      <p className="article-intro__deck">{article.deck}</p>
      {rating && <StarRating value={rating} className="article-intro__stars" />}
      <div className="article-intro__meta">
        <ReviewerProfile id={article.reviewer} />
        <p>
          <CalendarIcon />
          <time dateTime={article.date}>{formatDate.format(new Date(article.date))}</time>
        </p>
        <p>
          <ClockIcon />
          {article.minutes} דקות קריאה
        </p>
      </div>
    </header>
  )
}
