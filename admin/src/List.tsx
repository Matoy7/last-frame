import { useMemo, useState } from 'react'
import type { Section } from '../../src/content/articles.ts'
import { api, type Content, type StoredArticle } from './api.ts'
import { Confirm } from './Dialog.tsx'
import { WriterAvatar } from './Editor.tsx'

const sectionNames: Record<Section, string> = { reviews: 'ביקורת', opinion: 'דעה', events: 'אירוע' }
const tabs: [Section | 'all', string][] = [
  ['all', 'הכול'],
  ['reviews', 'ביקורות'],
  ['opinion', 'דעות'],
  ['events', 'אירועים'],
]
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' })
const formatDate = (d: string) => new Date(d).toLocaleDateString('he-IL', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

export function statusOf(a: StoredArticle) {
  if (a.status === 'draft') return { key: 'draft', label: 'טיוטה' }
  if (a.date > today()) return { key: 'scheduled', label: 'מתוזמנת' }
  return { key: 'live', label: 'מפורסמת' }
}

interface Props {
  content: Content
  site: string
  onOpen: (slug: string | null) => void
  onSaved: (message: string) => void
}

export function List({ content, site, onOpen, onSaved }: Props) {
  const [tab, setTab] = useState<Section | 'all'>('all')
  const [query, setQuery] = useState('')
  const [asking, setAsking] = useState<null | { kind: 'delete' | 'unpublish' | 'publish'; article: StoredArticle }>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const writers = Object.fromEntries(content.reviewers.map((w) => [w.id, w.name]))

  const rows = useMemo(() => {
    const q = query.trim()
    return content.articles
      .filter((a) => tab === 'all' || a.section === tab)
      .filter((a) => !q || [a.lines.join(' '), a.film?.name, a.subtitle, a.deck].some((t) => t?.includes(q)))
      .sort((a, b) => a.position - b.position)
  }, [content, tab, query])

  async function act() {
    if (!asking) return
    const { kind, article } = asking
    setBusy(true)
    setError('')
    try {
      if (kind === 'delete') await api.remove(article.slug)
      else await api.save({ ...article, status: kind === 'publish' ? 'published' : 'draft' }, false, undefined, [])
      onSaved(kind === 'delete' ? 'הכתבה נמחקה.' : kind === 'publish' ? 'הכתבה פורסמה. האתר מתעדכן.' : 'הכתבה הוסרה מהאתר ונשמרה כטיוטה.')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
      setAsking(null)
    }
  }

  return (
    <div className="list-page">
      <div className="list-head">
        <h1 className="page-heading">כתבות</h1>
        <button className="btn btn--primary" onClick={() => onOpen(null)}>
          כתבה חדשה
        </button>
      </div>
      <div className="list-tools">
        <div className="segmented" role="tablist">
          {tabs.map(([key, label]) => (
            <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? 'is-on' : ''} onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
        </div>
        <input className="input search" type="search" placeholder="חיפוש לפי שם סרט או כותרת" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {error && <p className="notice notice--error">{error}</p>}
      {rows.length === 0 ? (
        <p className="muted empty">לא נמצאו כתבות.</p>
      ) : (
        <ul className="rows">
          {rows.map((a) => {
            const st = statusOf(a)
            return (
              <li key={a.slug} className="item">
                <button className="item__main" onClick={() => onOpen(a.slug)}>
                  <span className="item__title">{a.lines.join(' ')}</span>
                  <span className="item__meta">
                    <span>{sectionNames[a.section]}</span>
                    <span className="item__writer">
                      <WriterAvatar id={a.reviewer} />
                      {writers[a.reviewer] ?? a.reviewer}
                    </span>
                    <span>{formatDate(a.date)}</span>
                    {content.home.featured.includes(a.slug) && <span>בדף הבית</span>}
                  </span>
                </button>
                <span className={`badge badge--${st.key}`}>{st.label}</span>
                <span className="item__actions">
                  {st.key === 'live' && (
                    <a className="link" href={`${site}/article/${a.slug}`} target="_blank" rel="noreferrer">
                      צפייה
                    </a>
                  )}
                  <button className="link" onClick={() => onOpen(a.slug)}>
                    עריכה
                  </button>
                  {a.status === 'draft' ? (
                    <button className="link" onClick={() => setAsking({ kind: 'publish', article: a })}>
                      פרסום
                    </button>
                  ) : (
                    <button className="link" onClick={() => setAsking({ kind: 'unpublish', article: a })}>
                      הסרה מהאתר
                    </button>
                  )}
                  <button className="link link--danger" onClick={() => setAsking({ kind: 'delete', article: a })}>
                    מחיקה
                  </button>
                </span>
              </li>
            )
          })}
        </ul>
      )}
      {asking && (
        <Confirm
          title={asking.kind === 'delete' ? 'למחוק את הכתבה?' : asking.kind === 'publish' ? 'לפרסם את הכתבה?' : 'להסיר את הכתבה מהאתר?'}
          text={
            asking.kind === 'delete'
              ? `״${asking.article.lines.join(' ')}״ תימחק מהאתר ומהרשימה. אם תצטרכו אותה בחזרה, אפשר לשחזר אותה בבקשה מיוחדת.`
              : asking.kind === 'publish'
                ? `״${asking.article.lines.join(' ')}״ תופיע באתר בעוד כדקה או שתיים.`
                : `״${asking.article.lines.join(' ')}״ תיעלם מהאתר ותישמר כטיוטה. אפשר לפרסם אותה שוב בכל רגע.`
          }
          confirm={busy ? 'רגע…' : asking.kind === 'delete' ? 'מחיקה' : asking.kind === 'publish' ? 'פרסום' : 'הסרה מהאתר'}
          danger={asking.kind === 'delete'}
          onClose={() => setAsking(null)}
          onDone={act}
        />
      )}
    </div>
  )
}
