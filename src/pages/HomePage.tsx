import { FeaturedCarousel } from '../components/FeaturedCarousel.tsx'
import { Masthead } from '../components/Masthead.tsx'
import { ReviewRail } from '../components/ReviewRail.tsx'
import { Spotlight } from '../components/Spotlight.tsx'
import { TopicRows } from '../components/TopicRows.tsx'
import { TopicsGrid } from '../components/TopicsGrid.tsx'
import { featured, spotlight, topics } from '../content/articles.ts'
import { usePhone } from '../hooks/useMediaQuery.ts'
import './HomePage.css'

/** Phones open with one large review at a time and move the new reviews up, above the feature. */
export function HomePage() {
  const phone = usePhone()
  const [newReviews, ...otherTopics] = topics
  return (
    <>
      <Masthead />
      {phone ? (
        <>
          <FeaturedCarousel articles={featured} />
          <TopicRows topic={newReviews} />
        </>
      ) : (
        <ReviewRail articles={[...featured, ...newReviews.items]} />
      )}
      <Spotlight article={spotlight} />
      <section className="home-topics" aria-label="נושאים מובילים">
        <TopicsGrid topics={phone ? otherTopics : topics} />
      </section>
    </>
  )
}
