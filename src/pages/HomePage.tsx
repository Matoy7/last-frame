import { Masthead } from '../components/Masthead.tsx'
import { ReviewCard } from '../components/ReviewCard.tsx'
import { Spotlight } from '../components/Spotlight.tsx'
import { TopicsGrid } from '../components/TopicsGrid.tsx'
import { featured, spotlight } from '../content/articles.ts'
import './HomePage.css'

export function HomePage() {
  return (
    <>
      <Masthead />
      <section className="home-featured" aria-label="ביקורות נבחרות">
        <ul>
          {featured.map((a, i) => (
            <li key={a.slug}>
              <ReviewCard article={a} priority={i === 0} />
            </li>
          ))}
        </ul>
      </section>
      <Spotlight article={spotlight} />
      <section className="home-topics" aria-label="נושאים מובילים">
        <TopicsGrid />
      </section>
    </>
  )
}
