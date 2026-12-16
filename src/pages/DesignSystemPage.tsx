import { useState } from 'react'
import { ArticleRow } from '../components/ArticleRow.tsx'
import { Byline } from '../components/Byline.tsx'
import { CarouselArrows } from '../components/CarouselArrows.tsx'
import { CalendarIcon, ClockIcon, CloseIcon, CommentIcon, LikeIcon, MenuIcon, PlusIcon, SearchIcon } from '../components/Icons.tsx'
import { CameraIllustration, DirectorsChairIllustration, LaurelIllustration, PopcornIllustration } from '../components/Illustrations.tsx'
import { ReviewCard } from '../components/ReviewCard.tsx'
import { ReviewerProfile } from '../components/ReviewerProfile.tsx'
import { StarRating } from '../components/StarRating.tsx'
import { TopicsGrid } from '../components/TopicsGrid.tsx'
import { Wordmark } from '../components/Wordmark.tsx'
import { featured, topics } from '../content/articles.ts'
import tokens from '../styles/tokens.css?raw'
import './DesignSystemPage.css'

/*
 * The live catalogue of the design system. Values are read from tokens.css and the samples are the
 * site's own components, so this page cannot drift away from the site.
 */
const desktopAt = tokens.indexOf('@media (min-width: 1024px)')
const read = (css: string, name: string) => css.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1].trim()
const phone = (name: string) => read(tokens, name) ?? ''
const desktop = (name: string) => read(tokens.slice(desktopAt), name) ?? phone(name)

const colors = [
  ['background', 'רקע', 'העמוד כולו'],
  ['ink', 'שחור', 'כל הטקסטים והכרטיסים הכהים'],
  ['orange', 'כתום', 'כפתורים, קישורים, תוויות וכוכבים'],
  ['white', 'לבן', 'שדות, תגובות וטקסט על רקע כהה'],
  ['cream', 'שמנת', 'ביקורות'],
  ['lavender', 'לבנדר', 'אירועים'],
  ['grey', 'אפור', 'טקסט משני'],
  ['silver', 'כסף', 'כוכבים ריקים וגוף המצלמה'],
  ['line', 'קו', 'קווי הפרדה'],
]

const styles = [
  ['display', 'כותרת ראשית', 'כותרת של עמוד ושל כתבה'],
  ['headline', 'כותרת מובילה', 'הכרטיס הגדול והמאמר המרכזי'],
  ['statement', 'משפט פתיחה', 'עמוד על האתר ושמות הכותבים בו'],
  ['heading', 'כותרת', 'מדורים וכרטיסי ביקורת'],
  ['subheading', 'תת כותרת ראשית', 'מתחת לשם האתר ולכותרת כתבה'],
  ['title', 'כותרת בשורה', 'כל הרשימות והכרטיסיות'],
  ['lead', 'פתיח', 'הקדמה לכתבה'],
  ['prose', 'טקסט רץ', 'גוף הכתבה'],
  ['text', 'תת כותרת וטקסט', 'מתחת לכל כותרת בכרטיס, ניווט ותגובות'],
  ['label', 'טקסט מודגש', 'כפתורים, שמות ותוויות'],
  ['meta', 'טקסט קטן', 'תפקיד, תאריך וכיתוב לתמונה'],
]

const weights: Record<string, string> = { 400: 'רגיל', 700: 'מודגש', 900: 'כבד' }

/** "900 2.5rem/3rem …" as sizes in px. */
function typeValues(value: string) {
  const [, weight, size, line] = value.match(/^(\d+) ([\d.]+)rem\/([\d.]+)rem/)!
  return { weight: weights[weight], size: `${Number(size) * 16} על ${Number(line) * 16}` }
}

const spaces = [
  ['half', 'כותרת ותת כותרת'],
  ['1', 'פריטים באותה קבוצה'],
  ['2', 'תמונה וטקסט'],
  ['3', 'שוליים בתוך כרטיס'],
  ['4', 'בין כרטיסים'],
  ['5', 'בין חלקים בכתבה'],
  ['6', 'בין מדורים במובייל'],
  ['7', 'לפני כותרת בכתבה'],
  ['8', 'בין מדורים בדסקטופ'],
  ['12', 'לפני הפוטר בדסקטופ'],
]

const shapes = [
  ['radius-large', 'כרטיסים ותמונות'],
  ['radius-small', 'שדות'],
  ['radius-round', 'כפתורים ותמונות פרופיל'],
]

const icons = [MenuIcon, CloseIcon, SearchIcon, CalendarIcon, ClockIcon, CommentIcon, LikeIcon, PlusIcon]

export default function DesignSystemPage() {
  const [step, setStep] = useState(1)
  return (
    <div className="inner-page ds">
      <h1 className="page-title">מערכת העיצוב</h1>
      <p className="ds__intro">
        כל האתר בנוי מהערכים שבעמוד הזה, במובייל ובדסקטופ. הערכים נקראים ישירות מהקוד, והדוגמאות הן הרכיבים האמיתיים של האתר.
      </p>

      <section>
        <h2>צבעים</h2>
        <ul className="ds__colors">
          {colors.map(([name, label, use]) => (
            <li key={name}>
              <span className="ds__swatch" style={{ background: `var(--color-${name})` }} />
              <h3>{label}</h3>
              <p>{use}</p>
              <p className="ds__value">
                <bdi dir="ltr">{phone(`color-${name}`)}</bdi>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>טקסט</h2>
        <p className="ds__note">גופן אחד, Heebo, בשלושה משקלים. כל גובה שורה הוא כפולה של 8. רק שתי הכותרות הגדולות משתנות בין מובייל לדסקטופ.</p>
        <ul className="ds__type">
          {styles.map(([name, label, use]) => {
            const small = typeValues(phone(`type-${name}`))
            const large = typeValues(desktop(`type-${name}`))
            return (
              <li key={name}>
                <p style={{ font: `var(--type-${name})` }}>{label}</p>
                <div>
                  <p>{use}</p>
                  <p className="ds__value">
                    {small.size === large.size ? small.size : `מובייל ${small.size}, דסקטופ ${large.size}`} • {small.weight}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section>
        <h2>רווחים</h2>
        <p className="ds__note">חוק השמונה: כל רווח הוא כפולה של 8. חצי צעד של 4 שמור לשורות ששייכות זו לזו.</p>
        <ul className="ds__spaces">
          {spaces.map(([name, use]) => (
            <li key={name}>
              <span style={{ width: `var(--space-${name})` }} />
              <p className="ds__value">{phone(`space-${name}`).replace('px', '')}</p>
              <p>{use}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>פינות</h2>
        <ul className="ds__shapes">
          {shapes.map(([name, use]) => (
            <li key={name}>
              <span style={{ borderRadius: `var(--${name})` }} />
              <h3>{use}</h3>
              <p className="ds__value">{name === 'radius-round' ? 'עגול' : phone(name).replace('px', '')}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>לוגו, סמלים ואייקונים</h2>
        <div className="ds__logo">
          <CameraIllustration />
          <Wordmark />
        </div>
        <div className="ds__art">
          <PopcornIllustration />
          <LaurelIllustration />
          <DirectorsChairIllustration />
        </div>
        <div className="ds__icons">
          {icons.map((Icon, i) => (
            <Icon key={i} />
          ))}
        </div>
      </section>

      <section>
        <h2>רכיבים</h2>
        <div className="ds__parts">
          <div>
            <h3>כפתור</h3>
            <button type="button" className="button">
              הוסיפו תגובה
            </button>
          </div>
          <div>
            <h3>תגית</h3>
            <p className="tag">דעה</p>
          </div>
          <div>
            <h3>דירוג</h3>
            <StarRating value={3.5} />
          </div>
          <div>
            <h3>כותב</h3>
            <ReviewerProfile id="dana-ben-horin" />
            <Byline id="dana-ben-horin" />
          </div>
          <div>
            <h3>חיצי קרוסלה</h3>
            <div className="ds__arrows">
              <CarouselArrows onStep={(by) => setStep((n) => ((n - 1 + by + 4) % 4) + 1)} />
              <span aria-live="polite">{step} מתוך 4</span>
            </div>
          </div>
        </div>

        <h3>כרטיס ביקורת</h3>
        <div className="ds__card">
          <ReviewCard article={featured[0]} />
        </div>

        <h3>שורה ברשימה</h3>
        <div className="ds__row">
          <ArticleRow article={featured[1]} />
        </div>

        <h3>כרטיסיות מדורים</h3>
        <TopicsGrid topics={topics} />
      </section>
    </div>
  )
}
