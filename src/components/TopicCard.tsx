import { Link } from 'react-router-dom'
import type { Topic } from '../content/articles.ts'
import { ArticleRow } from './ArticleRow.tsx'
import { topicArt } from './Illustrations.tsx'
import './TopicCard.css'

/** A topic on tablets and desktop. Phones use TopicRows. */
export function TopicCard({ topic }: { topic: Topic }) {
  const Illustration = topicArt[topic.tone]
  return (
    <section className={`topic topic--${topic.tone}`}>
      <Link to={topic.path} className="topic__header">
        <h3 className="topic__title">
          {topic.lines.map((line) => (
            <span key={line}>{line} </span>
          ))}
        </h3>
        <Illustration className="topic__art" />
      </Link>
      <ul>
        {topic.items.map((a) => (
          <li key={a.slug}>
            <ArticleRow article={a} showMeta={false} />
          </li>
        ))}
      </ul>
    </section>
  )
}
