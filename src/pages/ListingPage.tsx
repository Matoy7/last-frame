import { ArticleRow } from '../components/ArticleRow.tsx'
import { articles, type Category, type Section } from '../content/articles.ts'
import './pages.css'

export function ListingPage({ title, section, category }: { title: string; section?: Section; category?: Category }) {
  const items = articles.filter(
    (a) => (!section || a.section === section) && (!category || a.categories?.includes(category)),
  )
  return (
    <div className="inner-page">
      <h1 className="page-title">{title}</h1>
      <ul className="listing">
        {items.map((a) => (
          <li key={a.slug}>
            <ArticleRow article={a} summary />
          </li>
        ))}
      </ul>
    </div>
  )
}
