import { useEffect, useRef, useState, type FormEvent } from 'react'
import { isSample, type Article } from '../content/articles.ts'
import { sampleComments, type Comment } from '../content/comments.ts'
import { addComment, commentsEnabled, likeComment, loadComments } from '../content/commentsApi.ts'
import { reviewerUrl } from '../content/images.ts'
import { reviewers } from '../content/reviewers.ts'
import { CommentIcon, LikeIcon, PlusIcon } from './Icons.tsx'
import './Comments.css'

interface Saved {
  added: Comment[]
  liked: string[]
}

/** Comments and likes live in the visitor's own browser until the site has a comments service. */
function useSaved(slug: string) {
  const key = `last-frame:comments:${slug}`
  const [saved, setSaved] = useState<Saved>(() => {
    try {
      const value = JSON.parse(localStorage.getItem(key) ?? 'null')
      if (Array.isArray(value?.added) && Array.isArray(value?.liked)) return value
    } catch {
      // Storage is blocked or unreadable: start empty.
    }
    return { added: [], liked: [] }
  })
  const update = (next: Saved) => {
    setSaved(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // Still shown for this visit.
    }
  }
  return [saved, update] as const
}

const relative = new Intl.RelativeTimeFormat('he', { numeric: 'auto' })
const units = [['year', 31_536_000], ['month', 2_592_000], ['week', 604_800], ['day', 86_400], ['hour', 3_600], ['minute', 60]] as const

function timeAgo(iso: string) {
  const seconds = Math.max(0, (Date.now() - Date.parse(iso)) / 1000)
  const unit = units.find(([, size]) => seconds >= size)
  return unit ? relative.format(-Math.floor(seconds / unit[1]), unit[0]) : 'עכשיו'
}

function CommentForm({ label, onSubmit, onCancel, busy, error }: { label: string; onSubmit: (author: string, text: string) => void; onCancel: () => void; busy?: boolean; error?: string }) {
  const first = useRef<HTMLInputElement>(null)
  useEffect(() => first.current?.focus(), [])

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    if (data.get('website')) return
    const author = String(data.get('author')).trim()
    const text = String(data.get('text')).trim()
    if (author && text) onSubmit(author, text)
  }

  return (
    <form className="comment-form" aria-label={label} onSubmit={submit}>
      <label>
        שם
        <input ref={first} name="author" required pattern=".*\S.*" maxLength={40} autoComplete="name" />
      </label>
      <label>
        {label}
        <textarea name="text" required rows={4} maxLength={1000} />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="comment-form__trap" />
      {error && <p role="alert">{error}</p>}
      <div className="comment-form__actions">
        <button type="submit" className="button" disabled={busy}>
          פרסום
        </button>
        <button type="button" className="comment__action" onClick={onCancel}>
          ביטול
        </button>
      </div>
    </form>
  )
}

function CommentCard({ comment, liked, onLike, onReply }: { comment: Comment; liked: boolean; onLike: () => void; onReply: () => void }) {
  const editor = comment.reviewer && reviewers[comment.reviewer]
  const author = editor ? editor.name : comment.author
  const likes = comment.likes + (liked && !comment.remote ? 1 : 0)
  return (
    <article className="comment">
      {comment.reviewer ? (
        <img className="comment__avatar" src={reviewerUrl(comment.reviewer)} alt="" width={176} height={176} loading="lazy" />
      ) : (
        <span className="comment__avatar" aria-hidden="true">
          {author.charAt(0)}
        </span>
      )}
      <div className="comment__content">
        <header>
          <h3>{author}</h3>
          <time dateTime={comment.time}>{timeAgo(comment.time)}</time>
        </header>
        <p>{comment.text}</p>
        <div className="comment__actions">
          <button
            type="button"
            className="comment__action comment__like"
            aria-pressed={liked}
            aria-label={`אהבתי את התגובה של ${author}, ${likes} לייקים`}
            onClick={onLike}
          >
            <LikeIcon />
            {likes}
          </button>
          <button type="button" className="comment__action" aria-label={`השיבו ל${author}`} onClick={onReply}>
            השב
          </button>
        </div>
      </div>
    </article>
  )
}

/** Give it key={slug}: its state belongs to one article. */
export function Comments({ article }: { article: Article }) {
  const sample = isSample(article)
  /** Real articles use the shared comments service; sample articles keep invented, browser-only comments. */
  const remote = commentsEnabled && !sample
  const [saved, setSaved] = useSaved(article.slug)
  const [shared, setShared] = useState<Comment[]>([])
  const [loadFailed, setLoadFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  /** 'new' for a top-level comment, otherwise the id of the comment being answered. */
  const [writing, setWriting] = useState<string | null>(null)

  const refresh = () =>
    loadComments(article.slug).then(
      (list) => {
        setShared(list)
        setLoadFailed(false)
      },
      () => setLoadFailed(true),
    )

  useEffect(() => {
    if (remote) void refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remote, article.slug])

  /** Invented readers never appear under a real review. */
  const samples = sample ? sampleComments(article) : []
  const comments = remote ? shared : [...samples, ...saved.added]
  const threads = comments.filter((c) => !c.parent)

  const toggleLike = (id: string) => {
    const was = saved.liked.includes(id)
    setSaved({ ...saved, liked: was ? saved.liked.filter((x) => x !== id) : [...saved.liked, id] })
    if (remote) likeComment(id, was ? -1 : 1).catch(() => undefined)
  }

  const add = (parent?: string) => async (author: string, text: string) => {
    if (remote) {
      setBusy(true)
      setError('')
      try {
        await addComment(article.slug, author, text, parent)
        await refresh()
        setWriting(null)
      } catch {
        setError('לא הצלחנו לשמור את התגובה. נסו שוב בעוד רגע.')
      } finally {
        setBusy(false)
      }
      return
    }
    const now = new Date()
    setSaved({ ...saved, added: [...saved.added, { id: `own-${now.getTime()}`, author, text, parent, likes: 0, time: now.toISOString() }] })
    setWriting(null)
  }

  const card = (comment: Comment) => (
    <CommentCard
      comment={comment}
      liked={saved.liked.includes(comment.id)}
      onLike={() => toggleLike(comment.id)}
      onReply={() => setWriting(comment.parent ?? comment.id)}
    />
  )

  return (
    <section className="comments" aria-labelledby="comments-title">
      <h2 id="comments-title" className="comments__title">
        <CommentIcon />
        תגובות ({comments.length})
      </h2>
      <ul className="comments__list">
        {threads.map((thread) => {
          const replies = comments.filter((c) => c.parent === thread.id)
          return (
            <li key={thread.id}>
              {card(thread)}
              {(replies.length > 0 || writing === thread.id) && (
                <ul className="comments__replies">
                  {replies.map((reply) => (
                    <li key={reply.id}>{card(reply)}</li>
                  ))}
                  {writing === thread.id && (
                    <li>
                      <CommentForm label="התשובה שלכם" onSubmit={add(thread.id)} onCancel={() => setWriting(null)} busy={busy} error={error} />
                    </li>
                  )}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
      {writing === 'new' ? (
        <CommentForm label="התגובה שלכם" onSubmit={add()} onCancel={() => setWriting(null)} busy={busy} error={error} />
      ) : (
        <button type="button" className="button comments__add" onClick={() => setWriting('new')}>
          <PlusIcon />
          הוסיפו תגובה
        </button>
      )}
      <p className="comments__note">
        {remote
          ? loadFailed
            ? 'לא הצלחנו לטעון את התגובות. נסו לרענן את הדף.'
            : 'אין צורך להירשם. התגובות מוצגות לכולם.'
          : `${samples.length > 0 ? 'התגובות המוצגות הן לדוגמה. ' : ''}תגובה שתוסיפו תישמר בדפדפן שלכם בלבד.`}
      </p>
    </section>
  )
}
