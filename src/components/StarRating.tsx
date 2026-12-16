import type { Rating } from '../content/rating.ts'
import { StarIcon } from './Icons.tsx'
import './StarRating.css'

/** Five stars, with halves: the orange star lies over a silver one and is cut down the middle. */
export function StarRating({ value, className = '' }: { value: Rating; className?: string }) {
  return (
    <div className={`stars ${className}`} role="img" aria-label={`דירוג: ${value} מתוך 5 כוכבים`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n}>
          <StarIcon />
          {value > n - 1 && <StarIcon className={value < n ? 'is-on is-half' : 'is-on'} />}
        </span>
      ))}
    </div>
  )
}
