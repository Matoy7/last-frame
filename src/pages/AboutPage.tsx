import { featureSources, portraitUrl } from '../content/images.ts'
import { reviewers, type ReviewerId } from '../content/reviewers.ts'
import './pages.css'
import './AboutPage.css'

export function AboutPage() {
  return (
    <div className="inner-page about">
      <section className="about__intro">
        <div className="about__text">
          <h1>על האתר</h1>
          <p className="about__statement">הפריים האחרון הוא מגזין קולנוע ישראלי עצמאי: ביקורות, דעות ואירועים.</p>
          <p>
            אנחנו כותבים על קולנוע ישראלי ועולמי, ונותנים מקום מיוחד לסרטים ישראליים עצמאיים: כאלה שנעשים בתקציב קטן,
            באהבה גדולה, ולא תמיד מקבלים את תשומת הלב שמגיעה להם.
          </p>
          <p>השם שלנו הוא הרגע שבו המסך מחשיך והשיחה מתחילה. משם אנחנו כותבים.</p>
        </div>
        <img
          className="about__picture"
          {...featureSources('archive')}
          sizes="(min-width: 1024px) 900px, 100vw"
          width={1440}
          height={810}
          alt=""
        />
      </section>

      <section className="about__team" aria-labelledby="team">
        <h2 id="team" className="section-title">
          המערכת
        </h2>
        <ul>
          {(Object.keys(reviewers) as ReviewerId[]).map((id) => {
            const { name, role, bio } = reviewers[id]
            return (
              <li key={id} className="member">
                <div className="member__name">
                  <h3>{name}</h3>
                  <p>{role}</p>
                </div>
                <p className="member__bio">{bio}</p>
                <img className="member__portrait" src={portraitUrl(id)} width={384} height={352} alt="" loading="lazy" />
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
