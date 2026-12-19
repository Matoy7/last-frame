import { Node, mergeAttributes } from '@tiptap/core'
import { EditorContent, useEditor, useEditorState, type JSONContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useState } from 'react'
import { readPicture, uniqueName, type Upload } from './api.ts'
import { Ask } from './Dialog.tsx'
import { previewImages } from '../../src/content/images.ts'

/** A picture inside the text, with its caption. Stored by name; the build makes its sizes. */
const Picture = Node.create({
  name: 'picture',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes: () => ({ photo: { default: '' }, caption: { default: '' }, credit: { default: '' }, src: { default: '' } }),
  parseHTML: () => [{ tag: 'figure[data-picture]' }],
  renderHTML: ({ HTMLAttributes: a }) => [
    'figure',
    mergeAttributes({ 'data-picture': '', class: 'editor-picture' }),
    ['img', { src: a.src, alt: '' }],
    ['figcaption', {}, [a.caption, a.credit ? ` | צילום: ${a.credit}` : ''].join('')],
  ],
})

interface Props {
  initial: JSONContent
  onChange: (doc: JSONContent) => void
  /** Name for uploaded pictures, from the article's address. */
  base: string
  onUpload: (u: Upload) => void
}

type Asking = null | { kind: 'link'; href: string } | { kind: 'picture'; file?: { name: string; url: string; base64: string } } | { kind: 'caption'; caption: string; credit: string }

export function RichText({ initial, onChange, base, onUpload }: Props) {
  const [asking, setAsking] = useState<Asking>(null)
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2] },
        code: false,
        codeBlock: false,
        strike: false,
        underline: false,
        horizontalRule: false,
        orderedList: false,
        link: { openOnClick: false, autolink: true },
      }),
      Picture,
    ],
    content: initial,
    editorProps: { attributes: { class: 'article-body editor__content', dir: 'rtl' } },
    onUpdate: ({ editor }) => onChange(editor.getJSON()),
  })
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive('heading'),
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      link: e.isActive('link'),
      list: e.isActive('bulletList'),
      quote: e.isActive('blockquote'),
      picture: e.isActive('picture'),
      undo: e.can().undo(),
      redo: e.can().redo(),
    }),
  })
  if (!editor) return null
  const chain = () => editor.chain().focus()

  const tools: [string, string, boolean, () => void, boolean?][] = [
    ['כותרת ביניים', '', state.h2, () => chain().toggleHeading({ level: 2 }).run()],
    ['מודגש', 'B', state.bold, () => chain().toggleBold().run()],
    ['נטוי', 'I', state.italic, () => chain().toggleItalic().run()],
    ['קישור', '', state.link, () => setAsking({ kind: 'link', href: editor.getAttributes('link').href ?? '' })],
    ['רשימה', '', state.list, () => chain().toggleBulletList().run()],
    ['ציטוט', '', state.quote, () => chain().toggleBlockquote().run()],
  ]

  async function pickPicture() {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      const pic = await readPicture(file)
      setAsking({ kind: 'picture', file: { name: uniqueName(base), url: pic.url, base64: pic.base64 } })
    }
    input.click()
  }

  return (
    <div className="editor">
      <div className="editor__toolbar" role="toolbar" aria-label="עיצוב הטקסט" onMouseDown={(e) => e.preventDefault()}>
        {tools.map(([label, icon, on, run]) => (
          <button key={label} type="button" className={`tool${on ? ' is-on' : ''}`} onClick={run} title={label} aria-label={label} aria-pressed={on}>
            {icon ? (
              <span aria-hidden="true" className={`tool__icon tool__icon--${icon.toLowerCase()}`}>
                {icon}
              </span>
            ) : (
              <span className="tool__label">{label}</span>
            )}
          </button>
        ))}
        <button type="button" className="tool" onClick={pickPicture} title="הוספת תמונה">
          <span className="tool__label">תמונה</span>
        </button>
        {state.picture && (
          <button
            type="button"
            className="tool"
            onClick={() => {
              const a = editor.getAttributes('picture')
              setAsking({ kind: 'caption', caption: a.caption, credit: a.credit })
            }}
          >
            <span className="tool__label">כיתוב התמונה</span>
          </button>
        )}
        <span className="editor__spacer" />
        <button type="button" className="tool" onClick={() => chain().undo().run()} disabled={!state.undo} title="ביטול הפעולה האחרונה">
          <span className="tool__label">בטל</span>
        </button>
        <button type="button" className="tool" onClick={() => chain().redo().run()} disabled={!state.redo} title="חזרה על הפעולה">
          <span className="tool__label">חזור</span>
        </button>
      </div>
      <EditorContent editor={editor} />

      {asking?.kind === 'link' && (
        <Ask
          title="קישור"
          confirm="שמירה"
          fields={[{ name: 'href', label: 'כתובת הקישור (ריק להסרה)', value: asking.href, dir: 'ltr' }]}
          onClose={() => setAsking(null)}
          onDone={({ href }) => {
            setAsking(null)
            if (!href.trim()) chain().extendMarkRange('link').unsetLink().run()
            else {
              const url = /^(https?:|\/|mailto:)/.test(href) ? href.trim() : `https://${href.trim()}`
              if (editor.state.selection.empty && !state.link) chain().insertContent({ type: 'text', text: url, marks: [{ type: 'link', attrs: { href: url } }] }).run()
              else chain().extendMarkRange('link').setLink({ href: url }).run()
            }
          }}
        />
      )}
      {asking?.kind === 'picture' && asking.file && (
        <Ask
          title="תמונה בתוך הכתבה"
          confirm="הוספה"
          fields={[
            { name: 'caption', label: 'כיתוב', required: true },
            { name: 'credit', label: 'קרדיט (לא חובה)' },
          ]}
          onClose={() => setAsking(null)}
          onDone={({ caption, credit }) => {
            const f = asking.file!
            previewImages.set(f.name, f.url)
            onUpload({ name: `${f.name}.jpg`, base64: f.base64 })
            chain().insertContent({ type: 'picture', attrs: { photo: f.name, caption, credit, src: f.url } }).run()
            setAsking(null)
          }}
        />
      )}
      {asking?.kind === 'caption' && (
        <Ask
          title="כיתוב התמונה"
          confirm="שמירה"
          fields={[
            { name: 'caption', label: 'כיתוב', value: asking.caption, required: true },
            { name: 'credit', label: 'קרדיט (לא חובה)', value: asking.credit },
          ]}
          onClose={() => setAsking(null)}
          onDone={({ caption, credit }) => {
            chain().updateAttributes('picture', { caption, credit }).run()
            setAsking(null)
          }}
        />
      )}
    </div>
  )
}
