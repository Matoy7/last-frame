import { useCallback, useEffect, useMemo, useState } from 'react'
import { api, SignedOut, type Content, type Dashboard as Data } from './api.ts'

const ranges = [
  [7, '7 ימים'],
  [30, '30 ימים'],
  [90, '90 ימים'],
] as const

const deviceNames = { mobile: 'פלאפון', desktop: 'מחשב', tablet: 'טאבלט' } as const
const sectionNames: Record<string, string> = { reviews: 'ביקורת', opinion: 'דעה', events: 'אירוע' }
const num = (n: number) => n.toLocaleString('he-IL')
const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0)
const dayLabel = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric', timeZone: 'UTC' })

function ago(iso: string) {
  const m = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60_000))
  if (m < 1) return 'ממש עכשיו'
  if (m < 60) return m === 1 ? 'לפני דקה' : `לפני ${m} דקות`
  const h = Math.floor(m / 60)
  if (h < 24) return h === 1 ? 'לפני שעה' : h === 2 ? 'לפני שעתיים' : `לפני ${h} שעות`
  const d = Math.floor(h / 24)
  return d === 1 ? 'אתמול' : `לפני ${d} ימים`
}

const pageNames: Record<string, string> = { '/': 'דף הבית', '/reviews': 'ביקורות', '/opinions': 'דעות', '/events': 'אירועים', '/about': 'על האתר', '/topics': 'כל הנושאים' }

function sourceName(s: string) {
  if (s === 'direct') return 'כניסה ישירה'
  if (/google\./.test(s)) return 'גוגל'
  if (/facebook\.|fb\.|l\.facebook/.test(s)) return 'פייסבוק'
  if (/instagram\./.test(s)) return 'אינסטגרם'
  if (/(^|\.)t\.co$|twitter\.|x\.com/.test(s)) return 'X'
  if (/whatsapp\./.test(s)) return 'וואטסאפ'
  if (/youtube\.|youtu\.be/.test(s)) return 'יוטיוב'
  if (/bing\./.test(s)) return 'Bing'
  return s
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="stat">
      <span className="stat__label">{label}</span>
      <strong className="stat__value">{value}</strong>
      {note && <span className="stat__note">{note}</span>}
    </div>
  )
}

function Chart({ daily }: { daily: Data['daily'] }) {
  const max = Math.max(1, ...daily.map((d) => d.views))
  const every = Math.ceil(daily.length / 6)
  return (
    <figure className="chart">
      <div className="chart__bars" role="img" aria-label="מבקרים וצפיות לפי יום">
        {daily.map((d) => (
          <div key={d.day} className="chart__col" title={`${dayLabel(d.day)}: ${num(d.visitors)} מבקרים, ${num(d.views)} צפיות, ${num(d.new)} חדשים`}>
            <span className="chart__bar chart__bar--views" style={{ height: `${(d.views / max) * 100}%` }} />
            <span className="chart__bar chart__bar--visitors" style={{ height: `${(d.visitors / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="chart__axis" aria-hidden="true">
        {daily.map((d, i) => (
          <span key={d.day}>{i % every === 0 ? dayLabel(d.day) : ''}</span>
        ))}
      </div>
      <figcaption className="chart__legend">
        <span className="dot dot--visitors" />
        מבקרים ייחודיים
        <span className="dot dot--views" />
        צפיות בדפים
      </figcaption>
    </figure>
  )
}

export function Dashboard({ content, site }: { content: Content; site: string }) {
  const [days, setDays] = useState<number>(30)
  const [data, setData] = useState<Data | { configured: false } | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setData(await api.dashboard(days))
      setError('')
    } catch (e) {
      if (e instanceof SignedOut) location.reload()
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }, [days])

  useEffect(() => {
    void load()
    const timer = setInterval(load, 60_000)
    return () => clearInterval(timer)
  }, [load])

  const articles = useMemo(() => new Map(content.articles.map((a) => [a.slug, a])), [content])
  const titleOf = (slug: string) => articles.get(slug)?.lines.join(' ') ?? slug

  if (!data && !error) return <p className="loading">טוען נתונים…</p>

  return (
    <div className="stack-lg dashboard">
      <div className="row">
        <h1 className="dashboard__title">דשבורד</h1>
        <span className="top__spacer" />
        <div className="tabs" role="tablist" aria-label="טווח זמן">
          {ranges.map(([n, label]) => (
            <button key={n} role="tab" aria-selected={days === n} className="tab" onClick={() => setDays(n)}>
              {label}
            </button>
          ))}
        </div>
        <button className="btn" onClick={load} disabled={loading}>
          {loading ? 'מרענן…' : 'רענון'}
        </button>
      </div>

      {error && (
        <div className="notice notice--error" role="alert">
          {error}
        </div>
      )}

      {data && !data.configured && (
        <div className="notice">
          <strong>הדשבורד עדיין לא מחובר.</strong>
          <ol className="steps">
            <li>ב־Supabase, SQL Editor: מדביקים את הקובץ supabase/analytics.sql ולוחצים Run.</li>
            <li>מעתיקים את הערך שמוצג בסוף (ANALYTICS_TOKEN).</li>
            <li>ב־Cloudflare, בהגדרות הפרויקט last-frame-admin: מוסיפים Secret בשם ANALYTICS_TOKEN עם הערך, ומפעילים פריסה מחדש.</li>
          </ol>
        </div>
      )}

      {data?.configured && (
        <>
          <p className="muted">
            עכשיו באתר: <strong>{num(data.now_online)}</strong> · היום: {num(data.today.visitors)} מבקרים, {num(data.today.views)} צפיות · הנתונים מתרעננים כל דקה
          </p>

          <div className="stats">
            <Stat label="מבקרים ייחודיים" value={num(data.visitors)} note={`ב־${data.days} הימים האחרונים`} />
            <Stat label="מבקרים חדשים" value={num(data.new_visitors)} note={`${num(data.visitors - data.new_visitors)} חוזרים`} />
            <Stat label="צפיות בדפים" value={num(data.views)} note={`${num(data.sessions)} ביקורים`} />
            <Stat label="תגובות חדשות" value={num(data.comments_today)} note={`ב־24 שעות · ${num(data.comments_period)} בתקופה · ${num(data.comments_total)} בסך הכול`} />
          </div>

          <section className="card" aria-labelledby="d-daily">
            <h2 id="d-daily" className="card__title">
              לפי יום
            </h2>
            <Chart daily={data.daily} />
          </section>

          <div className="grid-2">
            <section className="card" aria-labelledby="d-devices">
              <h2 id="d-devices" className="card__title">
                מאיזה מכשיר נכנסים
              </h2>
              {(() => {
                const entries = (['mobile', 'desktop', 'tablet'] as const).map((k) => [k, data.devices[k] ?? 0] as const)
                const total = entries.reduce((s, [, n]) => s + n, 0)
                if (!total) return <p className="muted">עדיין אין נתונים.</p>
                return (
                  <>
                    <div className="split" role="img" aria-label="חלוקה לפי מכשיר">
                      {entries.map(([k, n]) => n > 0 && <span key={k} className={`split__part split__part--${k}`} style={{ flexGrow: n }} />)}
                    </div>
                    <ul className="plain">
                      {entries.map(([k, n]) => (
                        <li key={k}>
                          <span className={`dot dot--${k}`} />
                          {deviceNames[k]} <strong>{percent(n, total)}%</strong> <span className="muted">({num(n)})</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )
              })()}
            </section>

            <section className="card" aria-labelledby="d-sources">
              <h2 id="d-sources" className="card__title">
                מאיפה מגיעים
              </h2>
              {data.sources.length === 0 ? (
                <p className="muted">עדיין אין נתונים.</p>
              ) : (
                <ul className="plain">
                  {data.sources.map((s) => (
                    <li key={s.source}>
                      {sourceName(s.source)} <strong>{num(s.visitors)}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <section className="card" aria-labelledby="d-pages">
            <h2 id="d-pages" className="card__title">
              הכתבות שנקראות
            </h2>
            {data.pages.length === 0 ? (
              <p className="muted">עדיין אין נתונים.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>כתבה</th>
                    <th>מבקרים</th>
                    <th>צפיות</th>
                  </tr>
                </thead>
                <tbody>
                  {data.pages.map((p) => (
                    <tr key={p.slug}>
                      <td>
                        <a className="link" href={`${site}/article/${p.slug}`} target="_blank" rel="noreferrer">
                          {titleOf(p.slug)}
                        </a>{' '}
                        <span className="muted">{sectionNames[articles.get(p.slug)?.section ?? ''] ?? ''}</span>
                      </td>
                      <td>{num(p.visitors)}</td>
                      <td>{num(p.views)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {data.other_pages.length > 0 && (
              <p className="muted">
                דפים אחרים: {data.other_pages.map((p) => `${pageNames[p.path] ?? p.path} (${num(p.views)})`).join(' · ')}
              </p>
            )}
          </section>

          <section className="card" aria-labelledby="d-comments">
            <h2 id="d-comments" className="card__title">
              תגובות אחרונות
            </h2>
            {data.latest_comments.length === 0 ? (
              <p className="muted">עדיין אין תגובות.</p>
            ) : (
              <ul className="comments-feed">
                {data.latest_comments.map((c) => (
                  <li key={c.id} className={c.hidden ? 'is-hidden' : undefined}>
                    <div className="row">
                      <strong>{c.author}</strong>
                      {c.reply && <span className="pill">תשובה</span>}
                      {c.hidden && <span className="pill">מוסתרת</span>}
                      <span className="muted">{ago(c.at)}</span>
                      <span className="top__spacer" />
                      <a className="link" href={`${site}/article/${c.slug}`} target="_blank" rel="noreferrer">
                        {titleOf(c.slug)}
                      </a>
                    </div>
                    <p>{c.body}</p>
                  </li>
                ))}
              </ul>
            )}
            <p className="muted">להסתרת תגובה: בטבלה comments ב־Supabase מסמנים hidden.</p>
          </section>
        </>
      )}
    </div>
  )
}
