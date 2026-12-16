import { useEffect, useMemo, useRef, useState } from 'react'
import { articles, articleFullTitle, articleText, cardText, cardTitle } from '../content/articles.ts'
import { reviewers } from '../content/reviewers.ts'
import { ArticleRow } from './ArticleRow.tsx'
import { CloseIcon, SearchIcon } from './Icons.tsx'
import './SearchDialog.css'

const normalize = (s: string) => s.replace(/["'״׳“”‘’:,?]/g, '').replace(/[-–־\u00A0]/g, ' ').toLowerCase()

const index = articles.map((article) => ({
  article,
  text: normalize([articleFullTitle(article), cardTitle(article), cardText(article), article.summary, article.kicker, reviewers[article.reviewer].name, article.deck, articleText(article)].join(' ')),
}))

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open && !el.open) {
      setQuery('')
      el.showModal()
    } else if (!open && el.open) {
      el.close()
    }
  }, [open])

  const terms = normalize(query).split(/\s+/).filter(Boolean)
  const key = terms.join(' ')
  const results = useMemo(
    () => (key ? index.filter(({ text }) => key.split(' ').every((t) => text.includes(t))).map((r) => r.article) : []),
    [key],
  )

  return (
    <dialog
      ref={dialog}
      className="search"
      aria-label="חיפוש באתר"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="search__panel">
        <form className="search__form" role="search" onSubmit={(e) => e.preventDefault()}>
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="סרט, אירוע, מבקר…"
            aria-label="מה לחפש?"
          />
          <SearchIcon className="search__icon" />
          <button type="button" className="search__close" aria-label="סגירת החיפוש" onClick={onClose}>
            <CloseIcon />
          </button>
        </form>
        <p className="search__status" role="status">
          {key && (results.length ? `${results.length === 1 ? 'תוצאה אחת' : `${results.length} תוצאות`}` : 'לא מצאנו תוצאות. נסו מילה אחרת.')}
        </p>
        {results.length > 0 && (
          <ul className="search__results">
            {results.map((a) => (
              <li key={a.slug}>
                <ArticleRow article={a} summary onNavigate={onClose} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  )
}
