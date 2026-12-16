import type { Article } from '../content/articles.ts'
import { scoreSources } from '../content/rating.ts'
import './ReviewSources.css'

const formatDate = new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/** Under a review: how the stars were worked out, and what the writer read. */
export function ReviewSources({ article }: { article: Article }) {
  const { scores = {}, checked, sources = [] } = article
  return (
    <aside className="review-sources" aria-label="דירוג ומקורות">
      <h2>איך חושב הדירוג</h2>
      <p>
        הכוכבים הם ממוצע פשוט של הציונים באתרים האלה{checked && `, נכון ל${formatDate.format(new Date(checked))}`}. הם אינם הציון של
        הכותב.
      </p>
      <dl>
        {scoreSources.map(({ id, name, outOf }) => (
          <div key={id}>
            <dt>{name}</dt>
            <dd>{scores[id] === undefined ? 'חסר' : `${scores[id]} מתוך ${outOf}`}</dd>
          </div>
        ))}
      </dl>
      <h2>מקורות</h2>
      <ul>
        {sources.map(({ title, url }) => (
          <li key={url}>
            <a href={url}>{title}</a>
          </li>
        ))}
      </ul>
    </aside>
  )
}
