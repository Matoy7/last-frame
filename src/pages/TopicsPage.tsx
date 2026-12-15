import { TopicsGrid } from '../components/TopicsGrid.tsx'
import './pages.css'

export function TopicsPage() {
  return (
    <div className="inner-page">
      <h1 className="page-title">כל הנושאים</h1>
      <TopicsGrid />
    </div>
  )
}
