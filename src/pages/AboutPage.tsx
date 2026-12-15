import { ReviewerProfile } from '../components/ReviewerProfile.tsx'
import { reviewers, type ReviewerId } from '../content/reviewers.ts'
import './pages.css'

export function AboutPage() {
  return (
    <div className="inner-page">
      <h1 className="page-title">על האתר</h1>
      <div className="prose">
        <p className="prose__lead">הפריים האחרון הוא מגזין קולנוע ישראלי עצמאי: ביקורות, מאמרים, פסטיבלים ורשימות מומלצות.</p>
        <p>
          אנחנו כותבים על קולנוע ישראלי ועולמי, ונותנים מקום מיוחד לסרטים ישראליים עצמאיים: כאלה שנעשים בתקציב קטן, באהבה
          גדולה, ולא תמיד מקבלים את תשומת הלב שמגיעה להם.
        </p>
        <p>השם שלנו הוא הרגע שבו המסך מחשיך והשיחה מתחילה. משם אנחנו כותבים.</p>
      </div>
      <h2 className="section-title inner-page__subtitle">המערכת</h2>
      <ul className="team">
        {(Object.keys(reviewers) as ReviewerId[]).map((id) => (
          <li key={id}>
            <ReviewerProfile id={id} />
          </li>
        ))}
      </ul>
    </div>
  )
}
