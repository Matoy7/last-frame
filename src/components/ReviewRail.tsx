import type { Article } from '../content/articles.ts'
import { ReviewCard } from './ReviewCard.tsx'
import './ReviewRail.css'

/** Featured reviews on larger screens: a swipeable row on tablets, four equal columns on desktop. */
export function ReviewRail({ articles }: { articles: Article[] }) {
  return (
    <section className="review-rail" aria-label="ביקורות נבחרות">
      <ul>
        {articles.map((a, i) => (
          <li key={a.slug}>
            <ReviewCard article={a} priority={i === 0} />
          </li>
        ))}
      </ul>
    </section>
  )
}
