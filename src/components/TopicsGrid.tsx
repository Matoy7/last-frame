import type { Topic } from '../content/articles.ts'
import { usePhone } from '../hooks/useMediaQuery.ts'
import { TopicCard } from './TopicCard.tsx'
import { TopicRows } from './TopicRows.tsx'
import './TopicsGrid.css'

export function TopicsGrid({ topics }: { topics: Topic[] }) {
  const Topic = usePhone() ? TopicRows : TopicCard
  return (
    <div className="topics-grid">
      {topics.map((t) => (
        <Topic key={t.tone} topic={t} />
      ))}
    </div>
  )
}
