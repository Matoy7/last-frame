import { Link } from 'react-router-dom'
import { articlePath, type Article } from '../content/articles.ts'
import './LatestSidebar.css'

export function LatestSidebar({ articles }: { articles: Article[] }) {
  return (
    <aside className="latest" aria-labelledby="latest-title">
      <h2 id="latest-title" className="section-title">
        מהחדש באתר
      </h2>
      <ul>
        {articles.map((a) => (
          <li key={a.slug}>
            <Link to={articlePath(a)} className="latest__item">
              <h3>
                {a.lines.map((line) => (
                  <span key={line}>{line} </span>
                ))}
              </h3>
              <p>
                {a.kicker} • {a.minutes} דק׳
              </p>
            </Link>
          </li>
        ))}
      </ul>
      <Link to="/articles" className="button button--outline latest__all">
        לכל המאמרים
      </Link>
    </aside>
  )
}
