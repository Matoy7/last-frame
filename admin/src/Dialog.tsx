import { useEffect, useRef, type ReactNode } from 'react'

/** A small window over the screen, closed with Escape or the cancel button. */
export function Dialog({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog ref={ref} className="dialog" onCancel={(e) => (e.preventDefault(), onClose())}>
      <h2 className="dialog__title">{title}</h2>
      {children}
    </dialog>
  )
}

interface AskField {
  name: string
  label: string
  value?: string
  dir?: 'ltr' | 'rtl'
  required?: boolean
}

/** Asks for one or more short texts. */
export function Ask({ title, fields, confirm, onDone, onClose }: { title: string; fields: AskField[]; confirm: string; onDone: (v: Record<string, string>) => void; onClose: () => void }) {
  return (
    <Dialog title={title} onClose={onClose}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          onDone(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>)
        }}
      >
        {fields.map((f, i) => (
          <label key={f.name} className="field">
            <span className="field__label">{f.label}</span>
            <input name={f.name} defaultValue={f.value} dir={f.dir} required={f.required} autoFocus={i === 0} className="input" />
          </label>
        ))}
        <div className="row">
          <button className="btn btn--primary">{confirm}</button>
          <button type="button" className="btn" onClick={onClose}>
            ביטול
          </button>
        </div>
      </form>
    </Dialog>
  )
}

/** Asks before something that cannot be undone from the screen. */
export function Confirm({ title, text, confirm, danger, onDone, onClose }: { title: string; text: string; confirm: string; danger?: boolean; onDone: () => void; onClose: () => void }) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p className="dialog__text">{text}</p>
      <div className="row">
        <button className={`btn ${danger ? 'btn--danger' : 'btn--primary'}`} onClick={onDone} autoFocus>
          {confirm}
        </button>
        <button className="btn" onClick={onClose}>
          ביטול
        </button>
      </div>
    </Dialog>
  )
}
