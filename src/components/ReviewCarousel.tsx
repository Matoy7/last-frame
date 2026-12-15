import { useRef, useState } from 'react'
import type { Article } from '../content/articles.ts'
import { ReviewCard } from './ReviewCard.tsx'
import './ReviewCarousel.css'

/** Featured reviews: one card at a time on phones, a peeking row on tablets, four columns on desktop. */
export function ReviewCarousel({ articles }: { articles: Article[] }) {
  const list = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)

  /** Distance between the starts of two neighboring cards. */
  const step = () => {
    const [first, second] = list.current!.children as unknown as HTMLElement[]
    return first.offsetLeft - second.offsetLeft
  }

  // In a right-to-left row scrollLeft runs from 0 to negative values.
  const onScroll = () => setActive(Math.min(articles.length - 1, Math.round(-list.current!.scrollLeft / step())))
  const goTo = (index: number) => list.current!.scrollTo({ left: -index * step() })

  return (
    <section className="carousel" aria-label="ביקורות נבחרות">
      <ul ref={list} className="carousel__list" onScroll={onScroll}>
        {articles.map((a, i) => (
          <li key={a.slug}>
            <ReviewCard article={a} priority={i === 0} />
          </li>
        ))}
      </ul>
      <div className="carousel__dots">
        {articles.map((a, i) => (
          <button
            key={a.slug}
            type="button"
            aria-label={`ביקורת ${i + 1} מתוך ${articles.length}`}
            aria-current={i === active}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </section>
  )
}
