import { ArrowIcon } from './Icons.tsx'
import './CarouselArrows.css'

/** Previous and next, on the two sides of the nearest positioned ancestor. Right to left: next is on the left. */
export function CarouselArrows({ onStep }: { onStep: (by: 1 | -1) => void }) {
  return (
    <>
      <button type="button" className="carousel-arrow carousel-arrow--previous" aria-label="הביקורת הקודמת" onClick={() => onStep(-1)}>
        <ArrowIcon />
      </button>
      <button type="button" className="carousel-arrow carousel-arrow--next" aria-label="הביקורת הבאה" onClick={() => onStep(1)}>
        <ArrowIcon />
      </button>
    </>
  )
}
