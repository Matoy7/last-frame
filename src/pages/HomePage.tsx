import { FeaturedCarousel } from '../components/FeaturedCarousel.tsx'
import { Masthead } from '../components/Masthead.tsx'
import { ReviewRail } from '../components/ReviewRail.tsx'
import { Spotlight } from '../components/Spotlight.tsx'
import { TopicRows } from '../components/TopicRows.tsx'
import { TopicsGrid } from '../components/TopicsGrid.tsx'
import { articles, featured, spotlight, topics } from '../content/articles.ts'
import { usePhone } from '../hooks/useMediaQuery.ts'
import './HomePage.css'

/** The desktop row loops from six reviews up: the featured ones first, then the newest, then older reviews, none twice. */
const RAIL_SIZE = 6
function railArticles(newest: typeof featured) {
  const older = articles.filter((a) => a.section === 'reviews').sort((x, y) => y.date.localeCompare(x.date))
  const seen = new Set<string>()
  return [...featured, ...newest, ...older].filter((a) => !seen.has(a.slug) && seen.add(a.slug)).slice(0, Math.max(RAIL_SIZE, featured.length))
}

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
        <ReviewRail articles={railArticles(newReviews.items)} />
      )}
      <Spotlight article={spotlight} />
      <section className="home-topics" aria-label="נושאים מובילים">
        <TopicsGrid topics={phone ? otherTopics : topics} />
      </section>
    </>
  )
}
