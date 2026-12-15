import type { Rating } from '../content/articles.ts'
import { StarIcon } from './Icons.tsx'
import './StarRating.css'

export function StarRating({ value, className = '' }: { value: Rating; className?: string }) {
  return (
    <div className={`stars ${className}`} role="img" aria-label={`דירוג: ${value} מתוך 5 כוכבים`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} className={n <= value ? 'is-on' : undefined} />
      ))}
    </div>
  )
}
