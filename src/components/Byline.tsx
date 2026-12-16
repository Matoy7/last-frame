import { reviewers, type ReviewerId } from '../content/reviewers.ts'

/** The writer's name. Every card that links to an article shows it; review cards use ReviewerProfile instead. */
export function Byline({ id, large = false }: { id: ReviewerId; large?: boolean }) {
  return <p className={large ? 'byline byline--large' : 'byline'}>מאת {reviewers[id].name}</p>
}
