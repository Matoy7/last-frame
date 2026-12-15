import { Link } from 'react-router-dom'
import type { Topic, TopicTone } from '../content/articles.ts'
import { ArticleRow } from './ArticleRow.tsx'
import { DirectorsChairIllustration, LaurelIllustration, PopcornIllustration } from './Illustrations.tsx'
import './TopicCard.css'

const art: Record<TopicTone, typeof PopcornIllustration> = {
  cream: PopcornIllustration,
  lavender: LaurelIllustration,
  dark: DirectorsChairIllustration,
}

export function TopicCard({ topic }: { topic: Topic }) {
  const Illustration = art[topic.tone]
  return (
    <section className={`topic topic--${topic.tone}`}>
      <Link to={topic.path} className="topic__header">
        <Illustration className="topic__art" />
        <h3 className="topic__title">
          {topic.lines.map((line) => (
            <span key={line}>{line} </span>
          ))}
        </h3>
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
