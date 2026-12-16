import { Link } from 'react-router-dom'
import { articlePath, articleTitle, type Topic } from '../content/articles.ts'
import { thumbUrl } from '../content/images.ts'
import { Byline } from './Byline.tsx'
import { topicArt } from './Illustrations.tsx'
import './TopicRows.css'

/** A topic on phones: heading, link and one picture-led row for each article. Every topic uses this one layout. */
export function TopicRows({ topic }: { topic: Topic }) {
  const Illustration = topicArt[topic.tone]
  const id = `topic-${topic.tone}`
  return (
    <section className={`rows rows--${topic.tone}`} aria-labelledby={id}>
      <div className="rows__header">
        <Illustration className="rows__art" />
        <h2 id={id}>{topic.lines.join(' ')}</h2>
        <Link to={topic.path} className="rows__all">
          {topic.all}
        </Link>
      </div>
      <ul>
        {topic.items.map((a) => (
          <li key={a.slug}>
            <Link to={articlePath(a)} className="rows__row">
              <div className="rows__text">
                <h3>{articleTitle(a)}</h3>
                <p>{a.teaser ?? a.subtitle}</p>
                <Byline id={a.reviewer} />
              </div>
              <img src={thumbUrl(a)} alt="" width={348} height={280} loading="lazy" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
