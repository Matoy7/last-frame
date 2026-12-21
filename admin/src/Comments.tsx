import { useCallback, useEffect, useMemo, useState } from 'react'
import { api, SignedOut, type AdminComment, type Content } from './api.ts'

function when(iso: string) {
  return new Date(iso).toLocaleString('he-IL', { day: 'numeric', month: 'numeric', year: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jerusalem' })
}

export function Comments({ content, site }: { content: Content; site: string }) {
  const [list, setList] = useState<AdminComment[] | null>(null)
  const [configured, setConfigured] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  const load = useCallback(async () => {
    try {
      const res = await api.comments()
      setConfigured(res.configured)
      setList(res.comments ?? [])
      setError('')
    } catch (e) {
      if (e instanceof SignedOut) location.reload()
      setError((e as Error).message)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const titles = useMemo(() => new Map(content.articles.map((a) => [a.slug, a.lines.join(' ')])), [content])

  const groups = useMemo(() => {
    const bySlug = new Map<string, AdminComment[]>()
    for (const c of list ?? []) bySlug.set(c.slug, [...(bySlug.get(c.slug) ?? []), c])
    return [...bySlug.entries()].map(([slug, items]) => {
      const tops = items.filter((c) => !c.parent_id)
      const ids = new Set(items.map((c) => c.id))
      // A reply whose parent is gone is shown as a comment of its own.
      const roots = items.filter((c) => !c.parent_id || !ids.has(c.parent_id))
      return {
        slug,
        total: items.length,
        latest: items[0].at,
        roots: roots.length ? roots : tops,
        repliesOf: (id: string) => items.filter((c) => c.parent_id === id).reverse(),
      }
    })
  }, [list])

  const remove = async (c: AdminComment, replies: number) => {
    const note = replies ? `\nגם ${replies === 1 ? 'התשובה שנכתבה לה תימחק' : `${replies} התשובות שנכתבו לה יימחקו`}.` : ''
    if (!confirm(`למחוק לצמיתות את התגובה של ${c.author}?${note}`)) return
    setBusy(c.id)
    try {
      await api.deleteComment(c.id)
      await load()
    } catch (e) {
      if (e instanceof SignedOut) location.reload()
      setError((e as Error).message)
    } finally {
      setBusy('')
    }
  }

  if (!list && !error) return <p className="loading">טוען תגובות…</p>

  const row = (c: AdminComment, replies: number, isReply: boolean) => (
    <li key={c.id} className={isReply ? 'is-reply' : undefined}>
      <div className="row">
        <strong>{c.author}</strong>
        {isReply && <span className="pill">תשובה</span>}
        {c.hidden && <span className="pill">מוסתרת</span>}
        <span className="muted">{when(c.at)}</span>
        <span className="top__spacer" />
        <button type="button" className="link link--danger" disabled={busy === c.id} onClick={() => remove(c, replies)}>
          {busy === c.id ? 'מוחק…' : 'מחיקה'}
        </button>
      </div>
      <p>{c.body}</p>
    </li>
  )

  return (
    <div className="stack-lg dashboard">
      <div className="row">
        <h1 className="dashboard__title">תגובות</h1>
        <span className="top__spacer" />
        <button className="btn" onClick={load}>
          רענון
        </button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {!configured ? (
        <p className="muted">כדי לנהל תגובות צריך להגדיר את ANALYTICS_TOKEN, כמו בדשבורד.</p>
      ) : groups.length === 0 ? (
        <p className="muted">עדיין אין תגובות.</p>
      ) : (
        groups.map((g) => (
          <section className="card" key={g.slug}>
            <h2 className="card__title">
              <a className="link" href={`${site}/article/${g.slug}`} target="_blank" rel="noreferrer">
                {titles.get(g.slug) ?? g.slug}
              </a>{' '}
              <span className="muted">
                {g.total} {g.total === 1 ? 'תגובה' : 'תגובות'}
              </span>
            </h2>
            <ul className="comments-feed">
              {g.roots.flatMap((c) => {
                const replies = g.repliesOf(c.id)
                return [row(c, replies.length, Boolean(c.parent_id)), ...replies.map((r) => row(r, 0, true))]
              })}
            </ul>
          </section>
        ))
      )}
    </div>
  )
}
