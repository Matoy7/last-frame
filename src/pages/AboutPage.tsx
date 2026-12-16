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
          <p className="about__statement">
            הפריים האחרון הוא מגזין קולנוע ישראלי עצמאי, העוסק בביקורות, דעות ואירועים מעולם הקולנוע.
          </p>
          <p>
            בשנת 2024 נסגר אתר הקולנוע הישראלי ״בין השורות״. עבור רבים מחובבי הקולנוע, ובהם גם אנחנו, האתר היה הרבה יותר ממקום לקרוא ולכתוב על סרטים. הוא היה בית, קהילה ואכסניה לכותבים שחלקו אהבה משותפת לקולנוע. עם סגירתו מצאנו את עצמנו בלי המקום שבו התרגלנו להתבטא ולשתף את המחשבות שלנו.
          </p>
          <p>
            בשנת 2025 החלטנו להרים את הכפפה. שלושה כותבים ומפתח אחד לשעבר חברו יחד כדי להקים בית חדש. קראנו לו ״הפריים האחרון״, בהשראת משפט שנהג לומר אחד ממרצי הקולנוע של דנה: ״הסרט לא נגמר עד הפריים האחרון״.
          </p>
          <p>
            אנחנו מאמינים שקולנוע הוא הרבה יותר מבידור. הוא מעורר מחשבה, מייצר שיחות, מעורר מחלוקות ולפעמים פשוט גורם לנו להתאהב מחדש באולם החשוך.
          </p>
          <p>
            אנחנו מזמינים אתכם לקרוא, להגיב, לחלוק עלינו ולהצטרף לשיחה. רוצים לכתוב אצלנו, לקחת חלק בעשייה, לסייע או סתם להגיד לנו משהו? נשמח לשמוע מכם. שלחו לנו הודעה ונחזור אליכם.
          </p>
          <p>
            קריאה מהנה, ונתראה בפריים האחרון.
          </p>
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
          מי אנחנו?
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
