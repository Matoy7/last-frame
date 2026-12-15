import { FeaturedReview } from '../components/FeaturedReview.tsx'
import { LatestReviews } from '../components/LatestReviews.tsx'
import { Masthead } from '../components/Masthead.tsx'
import { ReviewRail } from '../components/ReviewRail.tsx'
import { Spotlight } from '../components/Spotlight.tsx'
import { TopicsGrid } from '../components/TopicsGrid.tsx'
import { featured, spotlight, topics } from '../content/articles.ts'
import { usePhone } from '../hooks/usePhone.ts'
import './HomePage.css'

/** Phones open with one review and give the new reviews a section of their own instead of a topic card. */
export function HomePage() {
  const phone = usePhone()
  const [newReviews, ...otherTopics] = topics
  return (
    <>
      <Masthead />
      {phone ? (
        <>
          <FeaturedReview article={featured[0]} />
          <LatestReviews articles={newReviews.items} path={newReviews.path} />
        </>
      ) : (
        <ReviewRail articles={featured} />
      )}
      <Spotlight article={spotlight} />
      <section className="home-topics" aria-label="נושאים מובילים">
        <TopicsGrid topics={phone ? otherTopics : topics} />
      </section>
    </>
  )
}
