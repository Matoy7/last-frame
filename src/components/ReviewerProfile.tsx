import { reviewerUrl } from '../content/images.ts'
import { reviewers, type ReviewerId } from '../content/reviewers.ts'
import './ReviewerProfile.css'

export function ReviewerProfile({ id, className = '' }: { id: ReviewerId; className?: string }) {
  const name = reviewers[id]?.name ?? ''
  const avatar = reviewerUrl(id)
  return (
    <div className={`reviewer ${className}`}>
      <p className="reviewer__name">{name}</p>
      {avatar && <img className="reviewer__avatar" src={avatar} alt="" width={176} height={176} loading="lazy" />}
    </div>
  )
}
