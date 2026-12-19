import type { JSONContent } from '@tiptap/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Block, Section } from '../../src/content/articles.ts'
import { featureSources, previewImages, reviewerUrl, stillSources } from '../../src/content/images.ts'
import { StarRating } from '../../src/components/StarRating.tsx'
import type { Rating } from '../../src/content/rating.ts'
import { api, readPicture, uniqueName, type Content, type StoredArticle, type Upload, type Writer } from './api.ts'
import { blocksToDoc, docToBlocks, slugify, wordCount } from './blocks.ts'
import { Confirm, Dialog } from './Dialog.tsx'
import { Preview } from './Preview.tsx'
import { RichText } from './RichText.tsx'

const sectionNames: Record<Section, string> = { reviews: 'ביקורת', opinion: 'דעה', events: 'אירוע' }
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' })
const words = (s = '') => s.split(/\s+/).filter(Boolean)

interface Form {
  section: Section
  title: string
  filmName: string
  year: string
  deck: string
  subtitle: string
  summary: string
  cardTitle: string
  highlight: string
  doc: JSONContent
  reviewer: string
  hero: string
  heroUrl: string
  /** Set once a new picture is chosen or the picture is removed. */
  heroChanged: boolean
  heroCaption: string
  heroCredit: string
  focus: string
  score: number | undefined
  date: string
  slug: string
  featured: boolean
}

function toForm(a: StoredArticle | undefined, featured: boolean, writers: Writer[]): Form {
  const body = a?.body ?? []
  const last = body.at(-1)
  const hasHighlight = typeof last === 'object' && last.type === 'quote'
  const hero = a?.wide ?? a?.still ?? ''
  return {
    section: a?.section ?? 'reviews',
    title: a?.lines.join(' ') ?? '',
    filmName: a?.film?.name ?? '',
    year: a?.film?.year ? String(a.film.year) : '',
    deck: a?.deck ?? '',
    subtitle: a?.subtitle ?? '',
    summary: a?.summary ?? '',
    cardTitle: a?.cardTitle ?? '',
    highlight: hasHighlight ? (last as { text: string }).text : '',
    doc: blocksToDoc(hasHighlight ? body.slice(0, -1) : body),
    reviewer: a?.reviewer ?? writers[0]?.id ?? '',
    hero,
    heroUrl: a?.wide ? featureSources(a.wide).src : a?.still ? stillSources(a.still).src : '',
    heroChanged: false,
    heroCaption: a?.heroCaption ?? '',
    heroCredit: a?.heroCredit ?? '',
    focus: a?.focus ?? '50% 30%',
    score: a?.score,
    date: a?.date ?? today(),
    slug: a?.slug ?? '',
    featured,
  }
}

function toArticle(f: Form, base: StoredArticle | undefined, status: 'draft' | 'published', position: number): StoredArticle {
  const body: Block[] = docToBlocks(f.doc)
  if (f.highlight.trim()) body.push({ type: 'quote', text: f.highlight.trim() })
  const isReview = f.section === 'reviews'
  const a: StoredArticle = {
    ...(base ?? {}),
    slug: f.slug,
    position: base?.position ?? position,
    status,
    date: f.date,
    section: f.section,
    kicker: base?.section === f.section ? base.kicker : sectionNames[f.section],
    minutes: Math.max(1, Math.round(wordCount(body) / 200)),
    reviewer: f.reviewer,
    final: true,
    lines: [f.title.trim()],
    subtitle: f.subtitle.trim(),
    summary: isReview ? f.deck.trim() : f.summary.trim(),
    deck: f.deck.trim(),
    body,
  }
  delete a.categories
  for (const k of ['cardTitle', 'film', 'score', 'heroCaption', 'heroCredit', 'thumb', 'photo', 'focus', 'teaser'] as const) delete a[k]
  if (base?.thumb) a.thumb = base.thumb
  if (base?.photo) a.photo = base.photo
  if (base?.teaser) a.teaser = base.teaser
  if (f.cardTitle.trim()) a.cardTitle = f.cardTitle.trim()
  if (isReview && f.filmName.trim()) a.film = { name: f.filmName.trim(), ...(Number(f.year) ? { year: Number(f.year) } : {}) }
  if (isReview && f.score) a.score = f.score
  if (f.heroChanged) {
    delete a.wide
    delete a.still
    // One upload serves both: the build makes the landscape sizes and the portrait crop.
    if (f.hero) Object.assign(a, { wide: f.hero, still: f.hero })
  }
  if (a.wide || a.still) a.focus = f.focus
  if (f.heroCaption.trim()) a.heroCaption = f.heroCaption.trim()
  if (f.heroCredit.trim()) a.heroCredit = f.heroCredit.trim()
  return a
}

/** The same limits the site's build checks, so a save never stops the site from publishing. */
function problems(f: Form, taken: boolean): string[] {
  const p: string[] = []
  if (!f.title.trim()) p.push('חסרה כותרת')
  if (!f.deck.trim()) p.push('חסרה כותרת משנה')
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(f.slug)) p.push('הכתובת יכולה להכיל רק אותיות באנגלית, ספרות ומקפים')
  else if (taken) p.push('כבר יש כתבה בכתובת הזאת')
  if (words(f.subtitle).length < 4) p.push('השורה הקצרה לכרטיסים צריכה לפחות ארבע מילים')
  if (f.section === 'opinion' && !f.cardTitle.trim()) p.push('לכתבת דעה צריך כותרת קצרה לכרטיסים')
  if (f.cardTitle && words(f.cardTitle).filter((w) => !/^\d+$/.test(w)).length > 2) p.push('הכותרת הקצרה לכרטיסים: עד שתי מילים (ומספר)')
  if (f.section !== 'reviews' && (f.summary.trim().length < 100 || f.summary.trim().length > 150))
    p.push(`התקציר לרשימות צריך 100 עד 150 תווים (עכשיו ${f.summary.trim().length})`)
  if (f.section === 'reviews' && !f.highlight.trim()) p.push('חסר משפט מודגש (Highlight)')
  if (!docToBlocks(f.doc).length) p.push('גוף הכתבה ריק')
  if (!f.reviewer) p.push('בחרו כותב או כותבת')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date)) p.push('תאריך לא תקין')
  return p
}

interface Props {
  content: Content
  slug: string | null
  onSaved: (message: string) => void
  onClose: () => void
  onWritersChanged: (w: Writer[]) => void
}

export function Editor({ content, slug, onSaved, onClose, onWritersChanged }: Props) {
  const base = content.articles.find((a) => a.slug === slug)
  const isNew = !base
  const initial = useMemo(() => toForm(base, slug ? content.home.featured.includes(slug) : false, content.reviewers), [base, slug, content])
  const [form, setForm] = useState<Form>(initial)
  const [uploads, setUploads] = useState<Upload[]>([])
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [errors, setErrors] = useState<string[]>([])
  const [busy, setBusy] = useState<string | null>(null)
  const [preview, setPreview] = useState(false)
  const [addingWriter, setAddingWriter] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const dirty = useRef(false)
  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    dirty.current = true
    setForm((f) => ({ ...f, [k]: v, ...(k === 'title' && !slugTouched ? { slug: slugify(v as string) } : {}) }))
  }

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => dirty.current && e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  const minPosition = Math.min(0, ...content.articles.map((a) => a.position)) - 1
  const taken = isNew && content.articles.some((a) => a.slug === form.slug)
  const isReview = form.section === 'reviews'
  const scheduled = form.date > today()
  const status = base?.status ?? 'draft'

  async function save(next: 'draft' | 'published') {
    const p = problems(form, taken)
    // A draft may be unfinished: only the address and the title must be there.
    const blocking = next === 'draft' ? p.filter((x) => /כתובת|כותרת$|חסרה כותרת$/.test(x)) : p
    setErrors(blocking)
    if (blocking.length) return window.scrollTo({ top: 0, behavior: 'smooth' })
    setBusy(next === 'draft' ? 'שומר טיוטה…' : 'מפרסם…')
    try {
      const article = toArticle(form, base, next, minPosition)
      if (next === 'draft' && !article.body.length) article.body = ['']
      await api.save(article, isNew, form.featured !== initial.featured || isNew ? form.featured : undefined, uploads)
      dirty.current = false
      onSaved(
        next === 'draft'
          ? 'הטיוטה נשמרה. היא לא מופיעה באתר.'
          : scheduled
            ? `נשמר. הכתבה תתפרסם ב־${new Date(form.date).toLocaleDateString('he-IL')}.`
            : 'נשמר. האתר מתעדכן ויציג את הכתבה בעוד כדקה או שתיים.',
      )
    } catch (e) {
      setErrors([(e as Error).message])
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setBusy(null)
    }
  }

  async function pickHero(file: File) {
    const pic = await readPicture(file)
    const name = uniqueName(form.slug || 'picture')
    previewImages.set(name, pic.url)
    setUploads((u) => [...u.filter((x) => !x.name.startsWith(form.hero + '.')), { name: `${name}.jpg`, base64: pic.base64 }])
    dirty.current = true
    setForm((f) => ({ ...f, hero: name, heroUrl: pic.url, heroChanged: true, focus: '50% 30%' }))
  }

  const draftArticle = toArticle(form, base, 'published', minPosition)

  return (
    <div className="editor-page">
      <div className="bar">
        <button className="btn btn--ghost" onClick={() => (dirty.current ? setLeaving(true) : onClose())}>
          חזרה לרשימה
        </button>
        <h1 className="bar__title">{isNew ? 'כתבה חדשה' : form.title || 'עריכה'}</h1>
        <span className={`badge badge--${status === 'published' ? (scheduled ? 'scheduled' : 'live') : 'draft'}`}>
          {isNew ? 'חדשה' : status === 'draft' ? 'טיוטה' : scheduled ? 'מתוזמנת' : 'מפורסמת'}
        </span>
      </div>

      {errors.length > 0 && (
        <div className="notice notice--error" role="alert">
          <p className="notice__title">צריך לתקן לפני השמירה:</p>
          <ul>
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="editor-grid">
        <div className="stack-lg">
          <section className="card">
            <h2 className="card__title">פרטי הכתבה</h2>
            <div className="segmented" role="radiogroup" aria-label="סוג הכתבה">
              {(Object.keys(sectionNames) as Section[]).map((s) => (
                <button key={s} type="button" role="radio" aria-checked={form.section === s} className={form.section === s ? 'is-on' : ''} onClick={() => set('section', s)}>
                  {sectionNames[s]}
                </button>
              ))}
            </div>
            {isReview && (
              <div className="row row--fields">
                <Field label="שם הסרט" hint="לשימוש פנימי">
                  <input className="input" value={form.filmName} onChange={(e) => set('filmName', e.target.value)} />
                </Field>
                <Field label="שנת יציאה" narrow>
                  <input className="input" inputMode="numeric" value={form.year} onChange={(e) => set('year', e.target.value.replace(/\D/g, '').slice(0, 4))} />
                </Field>
              </div>
            )}
            <Field label="כותרת" hint={isReview ? 'בדרך כלל שם הסרט בעברית' : undefined}>
              <input className="input input--title" value={form.title} onChange={(e) => set('title', e.target.value)} />
            </Field>
            <Field label="כותרת משנה" hint="מופיעה מתחת לכותרת בעמוד הכתבה">
              <textarea className="input" rows={3} value={form.deck} onChange={(e) => set('deck', e.target.value)} />
            </Field>
            <Field label="שורה קצרה לכרטיסים" hint={`מופיעה מתחת לכותרת בכרטיסים. לפחות ארבע מילים (${words(form.subtitle).length})`}>
              <input className="input" value={form.subtitle} onChange={(e) => set('subtitle', e.target.value)} />
            </Field>
            {!isReview && (
              <>
                <Field label="כותרת קצרה לכרטיסים" hint={form.section === 'opinion' ? 'חובה בכתבות דעה. עד שתי מילים ומספר' : 'לא חובה. עד שתי מילים ומספר'}>
                  <input className="input" value={form.cardTitle} onChange={(e) => set('cardTitle', e.target.value)} />
                </Field>
                <Field label="תקציר לרשימות" hint={`100 עד 150 תווים (${form.summary.trim().length})`}>
                  <textarea className="input" rows={3} value={form.summary} onChange={(e) => set('summary', e.target.value)} />
                </Field>
              </>
            )}
          </section>

          <section className="card">
            <h2 className="card__title">תוכן</h2>
            <Field label="משפט מודגש (Highlight)" hint={isReview ? 'מופיע בהבלטה בסוף הביקורת' : 'לא חובה. מופיע בהבלטה בסוף הכתבה'}>
              <textarea className="input" rows={2} value={form.highlight} onChange={(e) => set('highlight', e.target.value)} />
            </Field>
            <div className="field">
              <span className="field__label">גוף הכתבה</span>
              <RichText
                initial={initial.doc}
                base={form.slug}
                onChange={(doc) => set('doc', doc)}
                onUpload={(u) => setUploads((list) => [...list, u])}
              />
            </div>
          </section>
        </div>

        <aside className="stack-lg">
          <section className="card">
            <h2 className="card__title">פרסום</h2>
            <Field label="תאריך פרסום" hint={scheduled ? 'תאריך עתידי: הכתבה תעלה לאתר ביום הזה' : undefined}>
              <input className="input" type="date" value={form.date} onChange={(e) => set('date', e.target.value)} />
            </Field>
            <Field label="כתובת הכתבה" hint={`lastframe.co.il/article/${form.slug || '…'}${isNew ? '' : ' · שינוי ישבור קישורים ששותפו'}`}>
              <input
                className="input"
                dir="ltr"
                value={form.slug}
                disabled={!isNew}
                onChange={(e) => {
                  setSlugTouched(true)
                  set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))
                }}
              />
            </Field>
            <label className="check">
              <input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} />
              <span>להציג בראש דף הבית</span>
            </label>
            <div className="stack">
              <button className="btn btn--primary btn--wide" disabled={!!busy} onClick={() => save('published')}>
                {scheduled ? 'תזמון פרסום' : status === 'published' && !isNew ? 'עדכון באתר' : 'פרסום'}
              </button>
              <button className="btn btn--wide" disabled={!!busy} onClick={() => setPreview(true)}>
                תצוגה מקדימה
              </button>
              <button className="btn btn--ghost btn--wide" disabled={!!busy} onClick={() => save('draft')}>
                {status === 'published' && !isNew ? 'הסרה מהאתר ושמירה כטיוטה' : 'שמירת טיוטה'}
              </button>
            </div>
            {busy && <p className="muted" role="status">{busy}</p>}
          </section>

          <section className="card">
            <h2 className="card__title">כותב</h2>
            <div className="writers">
              {content.reviewers.map((w) => (
                <label key={w.id} className={`writer${form.reviewer === w.id ? ' is-on' : ''}`}>
                  <input type="radio" name="writer" checked={form.reviewer === w.id} onChange={() => set('reviewer', w.id)} />
                  <WriterAvatar id={w.id} />
                  <span>{w.name}</span>
                </label>
              ))}
            </div>
            <button className="btn btn--ghost" onClick={() => setAddingWriter(true)}>
              הוספת כותב
            </button>
          </section>

          <section className="card">
            <h2 className="card__title">תמונה ראשית</h2>
            {form.heroUrl ? (
              <>
                <p className="muted">לחצו על התמונה כדי לסמן את הנקודה החשובה בה (למשל פנים). כך היא תיחתך בטלפון ובכרטיסים.</p>
                <FocusPicker src={form.heroUrl} focus={form.focus} onChange={(v) => set('focus', v)} />
                <div className="row">
                  <label className="btn btn--ghost">
                    החלפה
                    <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && pickHero(e.target.files[0])} />
                  </label>
                  <button className="btn btn--ghost" onClick={() => setForm((f) => ((dirty.current = true), { ...f, hero: '', heroUrl: '', heroChanged: true }))}>
                    הסרה
                  </button>
                </div>
                <Field label="כיתוב" hint={`ריק: ״מתוך ${form.title || 'שם הכתבה'}״`}>
                  <input className="input" value={form.heroCaption} onChange={(e) => set('heroCaption', e.target.value)} />
                </Field>
                <Field label="קרדיט">
                  <input className="input" value={form.heroCredit} onChange={(e) => set('heroCredit', e.target.value)} />
                </Field>
              </>
            ) : (
              <label className="dropzone">
                <span>בחירת תמונה</span>
                <span className="muted">JPG או PNG, ברוחב 1600 פיקסלים לפחות</span>
                <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && pickHero(e.target.files[0])} />
              </label>
            )}
          </section>

          {isReview && (
            <section className="card">
              <h2 className="card__title">ציון</h2>
              <p className="muted">מופיע רק בסוף הביקורת.</p>
              <StarPicker value={form.score} onChange={(v) => set('score', v)} />
            </section>
          )}
        </aside>
      </div>

      {preview && <Preview article={draftArticle} onClose={() => setPreview(false)} />}
      {addingWriter && (
        <AddWriter
          writers={content.reviewers}
          onClose={() => setAddingWriter(false)}
          onAdded={(list, id) => {
            onWritersChanged(list)
            set('reviewer', id)
            setAddingWriter(false)
          }}
        />
      )}
      {leaving && (
        <Confirm
          title="לצאת בלי לשמור?"
          text="השינויים שלא נשמרו יאבדו."
          confirm="יציאה בלי לשמור"
          danger
          onClose={() => setLeaving(false)}
          onDone={() => ((dirty.current = false), onClose())}
        />
      )}
    </div>
  )
}

function Field({ label, hint, narrow, children }: { label: string; hint?: string; narrow?: boolean; children: React.ReactNode }) {
  return (
    <label className={`field${narrow ? ' field--narrow' : ''}`}>
      <span className="field__label">{label}</span>
      {children}
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  )
}

export function WriterAvatar({ id }: { id: string }) {
  const src = reviewerUrl(id)
  return src ? <img className="avatar" src={src} alt="" /> : <span className="avatar avatar--empty" aria-hidden="true" />
}

function FocusPicker({ src, focus, onChange }: { src: string; focus: string; onChange: (v: string) => void }) {
  const [x, y] = focus.split(' ').map((v) => parseFloat(v))
  return (
    <div
      className="focus"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        onChange(`${Math.round(((e.clientX - r.left) / r.width) * 100)}% ${Math.round(((e.clientY - r.top) / r.height) * 100)}%`)
      }}
    >
      <img src={src} alt="תצוגה מקדימה של התמונה הראשית" />
      <span className="focus__dot" style={{ left: `${x}%`, top: `${y}%` }} />
    </div>
  )
}

function StarPicker({ value, onChange }: { value?: number; onChange: (v: number | undefined) => void }) {
  return (
    <div className="stack">
      <div className="star-picker" dir="ltr" role="radiogroup" aria-label="ציון">
        <StarRating value={(value ?? 0) as Rating} className="star-picker__stars" />
        <div className="star-picker__hits">
          {Array.from({ length: 10 }, (_, i) => (i + 1) / 2).map((v) => (
            <button key={v} type="button" role="radio" aria-checked={value === v} aria-label={`${v} מתוך 5`} onClick={() => onChange(v)} />
          ))}
        </div>
      </div>
      <div className="row">
        <strong>{value ? `${value} מתוך 5` : 'ללא ציון'}</strong>
        {value && (
          <button type="button" className="link" onClick={() => onChange(undefined)}>
            הסרת הציון
          </button>
        )}
      </div>
    </div>
  )
}

function AddWriter({ writers, onClose, onAdded }: { writers: Writer[]; onClose: () => void; onAdded: (w: Writer[], id: string) => void }) {
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [photo, setPhoto] = useState<{ url: string; base64: string } | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <Dialog title="הוספת כותב" onClose={onClose}>
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault()
          let id = slugify(name) || 'writer'
          while (writers.some((w) => w.id === id)) id += '-2'
          setBusy(true)
          try {
            const list = [...writers, { id, name: name.trim(), bio: bio.trim() }]
            await api.saveWriters(list, photo ? [{ name: `reviewers/${id}.jpg`, base64: photo.base64 }] : [])
            if (photo) previewImages.set(`reviewer:${id}`, photo.url)
            onAdded(list, id)
          } catch (err) {
            setError((err as Error).message)
          } finally {
            setBusy(false)
          }
        }}
      >
        <label className="field">
          <span className="field__label">שם מלא</span>
          <input className="input" required value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        </label>
        <label className="field">
          <span className="field__label">כמה מילים עליו או עליה</span>
          <textarea className="input" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
          <span className="field__hint">מופיע בעמוד ״על האתר״</span>
        </label>
        <div className="row">
          {photo ? <img className="avatar avatar--large" src={photo.url} alt="" /> : <span className="avatar avatar--large avatar--empty" />}
          <label className="btn btn--ghost">
            {photo ? 'החלפת תמונה' : 'בחירת תמונה'}
            <input type="file" accept="image/*" hidden onChange={async (e) => e.target.files?.[0] && setPhoto(await readPicture(e.target.files[0], 800))} />
          </label>
        </div>
        {error && <p className="error">{error}</p>}
        <div className="row">
          <button className="btn btn--primary" disabled={busy}>
            {busy ? 'שומר…' : 'הוספה'}
          </button>
          <button type="button" className="btn" onClick={onClose}>
            ביטול
          </button>
        </div>
      </form>
    </Dialog>
  )
}
