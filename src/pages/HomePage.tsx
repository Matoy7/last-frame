import { Masthead } from '../components/Masthead.tsx'
import { ReviewCarousel } from '../components/ReviewCarousel.tsx'
import { Spotlight } from '../components/Spotlight.tsx'
import { TopicsGrid } from '../components/TopicsGrid.tsx'
import { featured, spotlight } from '../content/articles.ts'
import './HomePage.css'

export function HomePage() {
  return (
    <>
      <Masthead />
      <ReviewCarousel articles={featured} />
      <Spotlight article={spotlight} />
      <section className="home-topics" aria-label="נושאים מובילים">
        <TopicsGrid />
      </section>
    </>
  )
}
