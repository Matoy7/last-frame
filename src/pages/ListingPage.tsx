import { ArticleRow } from '../components/ArticleRow.tsx'
import { articles, type Section } from '../content/articles.ts'
import './pages.css'

export function ListingPage({ title, section }: { title: string; section?: Section }) {
  const items = section ? articles.filter((a) => a.section === section) : articles
  return (
    <div className="inner-page">
      <h1 className="page-title">{title}</h1>
      <ul className="listing">
        {items.map((a) => (
          <li key={a.slug}>
            <ArticleRow article={a} />
          </li>
        ))}
      </ul>
    </div>
  )
}
