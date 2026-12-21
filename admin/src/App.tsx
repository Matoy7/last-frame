import { useCallback, useEffect, useState } from 'react'
import { Wordmark } from '../../src/components/Wordmark.tsx'
import { reviewers as siteWriters } from '../../src/content/reviewers.ts'
import { featureSources, previewImages, reviewerUrl, stillSources } from '../../src/content/images.ts'
import { api, SignedOut, type Content, type Writer } from './api.ts'
import { Comments } from './Comments.tsx'
import { Dashboard } from './Dashboard.tsx'
import { Editor } from './Editor.tsx'
import { List } from './List.tsx'
import { Login } from './Login.tsx'

type Route = { page: 'list' } | { page: 'dashboard' } | { page: 'comments' } | { page: 'edit'; slug: string | null }
const readRoute = (): Route => {
  const h = location.hash.slice(1)
  if (h === 'dashboard') return { page: 'dashboard' }
  if (h === 'comments') return { page: 'comments' }
  if (h === 'new') return { page: 'edit', slug: null }
  if (h.startsWith('edit/')) return { page: 'edit', slug: decodeURIComponent(h.slice(5)) }
  return { page: 'list' }
}

/** Writers added in the admin, so the preview shows their names before the site is rebuilt. */
const syncWriters = (list: Writer[]) => list.forEach(({ id, name, bio }) => (siteWriters[id] = { name, bio }))

/** Pictures uploaded after this admin was built are shown straight from the upload. */
function registerNewPictures(c: Content) {
  const names = c.articles.flatMap((a) => [a.wide, a.still, ...a.body.map((b) => (typeof b === 'object' && b.type === 'image' ? b.photo : undefined))])
  for (const name of new Set(names)) if (name && !previewImages.has(name) && !featureSources(name).src && !stillSources(name).src) previewImages.set(name, `/api/uploads/${name}.jpg`)
  for (const w of c.reviewers) if (!reviewerUrl(w.id)) previewImages.set(`reviewer:${w.id}`, `/api/uploads/reviewers/${w.id}.jpg`)
}

type Publishing = null | { state: 'running' | 'done' | 'failed'; since: number }

export function App() {
  const [signed, setSigned] = useState<boolean | null>(null)
  const [site, setSite] = useState('')
  const [content, setContent] = useState<Content | null>(null)
  const [route, setRoute] = useState<Route>(readRoute)
  const [toast, setToast] = useState('')
  const [loadError, setLoadError] = useState('')
  const [publishing, setPublishing] = useState<Publishing>(null)

  const handle = useCallback((e: unknown) => {
    if (e instanceof SignedOut) setSigned(false)
    else setLoadError((e as Error).message)
  }, [])

  const load = useCallback(async () => {
    try {
      const c = await api.content()
      syncWriters(c.reviewers)
      registerNewPictures(c)
      setContent(c)
      setLoadError('')
    } catch (e) {
      handle(e)
    }
  }, [handle])

  useEffect(() => {
    api
      .me()
      .then((m) => {
        setSite(m.site)
        setSigned(true)
      })
      .catch(() => setSigned(false))
  }, [])
  useEffect(() => {
    if (signed) load()
  }, [signed, load])
  useEffect(() => {
    const on = () => setRoute(readRoute())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  // After a save, follow the site's publishing until it is done.
  useEffect(() => {
    if (publishing?.state !== 'running') return
    const timer = setInterval(async () => {
      try {
        const run = await api.deploy()
        if (run && new Date(run.at).getTime() > publishing.since - 30_000 && run.status === 'completed')
          setPublishing({ state: run.conclusion === 'success' ? 'done' : 'failed', since: publishing.since })
      } catch (e) {
        handle(e)
      }
    }, 8000)
    return () => clearInterval(timer)
  }, [publishing, handle])

  const go = (r: Route) => {
    location.hash = r.page === 'list' ? '' : r.page === 'dashboard' ? 'dashboard' : r.page === 'comments' ? 'comments' : r.slug ? `edit/${encodeURIComponent(r.slug)}` : 'new'
    window.scrollTo(0, 0)
  }
  const saved = (message: string) => {
    setToast(message)
    setTimeout(() => setToast(''), 6000)
    setPublishing({ state: 'running', since: Date.now() })
    go({ page: 'list' })
    load()
  }

  if (signed === null) return <p className="loading">טוען…</p>
  if (!signed) return <Login onDone={() => setSigned(true)} />

  return (
    <div className="app">
      <header className="top">
        <a className="top__brand" href="#" aria-label="לרשימת הכתבות">
          <Wordmark />
          <span className="top__tag">ניהול</span>
        </a>
        {publishing && (
          <span className={`publish publish--${publishing.state}`} role="status">
            {publishing.state === 'running' ? 'האתר מתעדכן…' : publishing.state === 'done' ? 'האתר עודכן' : 'עדכון האתר נכשל, נסו לשמור שוב'}
          </span>
        )}
        <a className="link" href="#" aria-current={route.page === 'list' || route.page === 'edit' ? 'page' : undefined}>
          כתבות
        </a>
        <a className="link" href="#dashboard" aria-current={route.page === 'dashboard' ? 'page' : undefined}>
          דשבורד
        </a>
        <a className="link" href="#comments" aria-current={route.page === 'comments' ? 'page' : undefined}>
          תגובות
        </a>
        <span className="top__spacer" />
        <a className="link" href={site} target="_blank" rel="noreferrer">
          לאתר
        </a>
        <button className="link" onClick={() => api.logout().finally(() => setSigned(false))}>
          התנתקות
        </button>
      </header>
      <div className="content">
        {loadError && (
          <div className="notice notice--error" role="alert">
            {loadError}{' '}
            <button className="link" onClick={load}>
              לנסות שוב
            </button>
          </div>
        )}
        {!content ? (
          !loadError && <p className="loading">טוען את הכתבות…</p>
        ) : route.page === 'dashboard' ? (
          <Dashboard content={content} site={site} />
        ) : route.page === 'comments' ? (
          <Comments content={content} site={site} />
        ) : route.page === 'list' ? (
          <List content={content} site={site} onOpen={(slug) => go({ page: 'edit', slug })} onSaved={saved} />
        ) : (
          <Editor
            key={route.slug ?? 'new'}
            content={content}
            slug={route.slug}
            onSaved={saved}
            onClose={() => go({ page: 'list' })}
            onWritersChanged={(reviewers) => {
              syncWriters(reviewers)
              setContent((c) => c && { ...c, reviewers })
            }}
          />
        )}
      </div>
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  )
}
