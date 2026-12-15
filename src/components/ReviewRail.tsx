import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { Article } from '../content/articles.ts'
import { useDesktop, useReducedMotion } from '../hooks/useMediaQuery.ts'
import { CarouselArrows } from './CarouselArrows.tsx'
import { ReviewCard } from './ReviewCard.tsx'
import './ReviewRail.css'

const VISIBLE = 4

/**
 * Reviews on larger screens: a swipeable row on tablets; on desktop four columns and two arrows,
 * one review per click, in an endless loop.
 *
 * The desktop row starts with one card hidden past the right edge and ends with the rest past the
 * left edge. A click reorders the cards and then plays the row from where they were to their new places.
 */
export function ReviewRail({ articles }: { articles: Article[] }) {
  const desktop = useDesktop()
  const reducedMotion = useReducedMotion()
  const list = useRef<HTMLUListElement>(null)
  const [first, setFirst] = useState(0)
  const count = articles.length
  const loops = desktop && count >= VISIBLE + 2
  const row = loops ? articles.map((_, i) => articles[(first - 1 + i + count) % count]) : articles

  const step = (by: 1 | -1) => {
    const el = list.current!
    const [a, b] = el.children as unknown as HTMLElement[]
    const distance = a.offsetLeft - b.offsetLeft
    // A quick second click continues from the current position instead of jumping.
    const moving = new DOMMatrix(getComputedStyle(el).transform).m41
    flushSync(() => setFirst((i) => (i + by + count) % count))
    if (reducedMotion) return
    el.getAnimations().forEach((animation) => animation.cancel())
    const from = Math.max(-distance, Math.min(distance, moving - by * distance))
    el.animate([{ transform: `translateX(${from}px)` }, { transform: 'none' }], {
      duration: 600,
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
    })
  }

  return (
    <section className={`review-rail${loops ? ' review-rail--loop' : ''}`} aria-label="ביקורות נבחרות">
      <div className="review-rail__window">
        <ul ref={list}>
          {row.map((a, i) => (
            <li key={a.slug} inert={loops && (i < 1 || i > VISIBLE)}>
              <ReviewCard article={a} priority={a === articles[0]} />
            </li>
          ))}
        </ul>
      </div>
      {loops && <CarouselArrows onStep={step} />}
    </section>
  )
}
