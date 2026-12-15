import { useEffect, useRef, useState, type TouchEvent } from 'react'
import type { Article } from '../content/articles.ts'
import { useReducedMotion } from '../hooks/useMediaQuery.ts'
import { CarouselArrows } from './CarouselArrows.tsx'
import { FeaturedReview } from './FeaturedReview.tsx'
import './FeaturedCarousel.css'

const SECONDS_PER_REVIEW = 6
const SWIPE_DISTANCE = 40

/** The lead card on phones. The reviews fade into each other, by themselves or by arrow, dot or swipe. */
export function FeaturedCarousel({ articles }: { articles: Article[] }) {
  const [active, setActive] = useState(0)
  const [held, setHeld] = useState(false)
  const reducedMotion = useReducedMotion()
  const touch = useRef({ x: 0, y: 0 })

  const step = (by: number) => setActive((i) => (i + by + articles.length) % articles.length)

  // Restarts on every change, so a review chosen by hand also gets its full time.
  useEffect(() => {
    if (held || reducedMotion) return
    const timer = setTimeout(() => step(1), SECONDS_PER_REVIEW * 1000)
    return () => clearTimeout(timer)
  }, [active, held, reducedMotion])

  const onTouchStart = (e: TouchEvent) => {
    setHeld(true)
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const onTouchEnd = (e: TouchEvent) => {
    setHeld(false)
    const x = e.changedTouches[0].clientX - touch.current.x
    const y = e.changedTouches[0].clientY - touch.current.y
    // The next review waits on the left, so a swipe to the right brings it in.
    if (Math.abs(x) > SWIPE_DISTANCE && Math.abs(x) > Math.abs(y)) step(x > 0 ? 1 : -1)
  }

  return (
    <section
      className="featured-carousel"
      aria-label="ביקורות נבחרות"
      onFocus={(e) => setHeld(e.target.matches(':focus-visible'))}
      onBlur={() => setHeld(false)}
    >
      <div className="featured-carousel__stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onTouchCancel={() => setHeld(false)}>
        {articles.map((a, i) => (
          <div key={a.slug} className={`featured-carousel__slide${i === active ? ' is-active' : ''}`} inert={i !== active}>
            <FeaturedReview article={a} priority={i === 0} />
          </div>
        ))}
        <CarouselArrows onStep={step} />
      </div>
      <div className="featured-carousel__dots">
        {articles.map((a, i) => (
          <button
            key={a.slug}
            type="button"
            aria-label={`ביקורת ${i + 1} מתוך ${articles.length}`}
            aria-current={i === active}
            onClick={() => setActive(i)}
          />
        ))}
      </div>
    </section>
  )
}
