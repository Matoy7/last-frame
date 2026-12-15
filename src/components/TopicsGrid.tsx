import type { Topic } from '../content/articles.ts'
import { TopicCard } from './TopicCard.tsx'
import './TopicsGrid.css'

export function TopicsGrid({ topics }: { topics: Topic[] }) {
  return (
    <div className="topics-grid">
      {topics.map((t) => (
        <TopicCard key={t.tone} topic={t} />
      ))}
    </div>
  )
}
