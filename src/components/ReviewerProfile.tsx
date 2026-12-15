import { reviewerUrl } from '../content/images.ts'
import { reviewers, type ReviewerId } from '../content/reviewers.ts'
import './ReviewerProfile.css'

export function ReviewerProfile({ id, className = '' }: { id: ReviewerId; className?: string }) {
  const { name, role } = reviewers[id]
  return (
    <div className={`reviewer ${className}`}>
      <div className="reviewer__text">
        <p className="reviewer__name">{name}</p>
        <p className="reviewer__role">{role}</p>
      </div>
      <img className="reviewer__avatar" src={reviewerUrl(id)} alt="" width={176} height={176} loading="lazy" />
    </div>
  )
}
