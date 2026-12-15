import { Link } from 'react-router-dom'
import './pages.css'

export function NotFoundPage() {
  return (
    <div className="inner-page">
      <h1 className="page-title">הדף לא נמצא</h1>
      <div className="prose">
        <p>הקישור שהגעתם ממנו כבר לא פעיל, או שהכתובת הוקלדה לא נכון.</p>
      </div>
      <Link to="/" className="button inner-page__action">
        לדף הבית
      </Link>
    </div>
  )
}
