import { Link } from 'react-router-dom'
import { ArrowIcon } from '../components/Icons.tsx'
import { LatestSidebar } from '../components/LatestSidebar.tsx'
import { Masthead } from '../components/Masthead.tsx'
import { ReviewCard } from '../components/ReviewCard.tsx'
import { TopicsGrid } from '../components/TopicsGrid.tsx'
import { featured, latest } from '../content/articles.ts'
import './HomePage.css'

export function HomePage() {
  return (
    <>
      <Masthead />
      <div className="home-top">
        <section className="home-featured" aria-label="ביקורות נבחרות">
          <ul>
            {featured.map((a, i) => (
              <li key={a.slug}>
                <ReviewCard article={a} priority={i === 0} />
              </li>
            ))}
          </ul>
        </section>
        <LatestSidebar articles={latest} />
      </div>
      <section className="home-topics" aria-labelledby="topics-title">
        <div className="home-topics__header">
          <h2 id="topics-title" className="section-title">
            נושאים מובילים
          </h2>
          <Link to="/topics" className="home-topics__all">
            לכל הנושאים
            <ArrowIcon />
          </Link>
        </div>
        <TopicsGrid />
      </section>
    </>
  )
}
