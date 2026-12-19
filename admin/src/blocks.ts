// The site keeps an article body as a list of blocks (src/content/articles.ts): paragraphs written
// with **bold**, *italics* and [links](url), headings, quotes, lists and pictures. The editor works
// on a rich-text document. These two functions turn one into the other without losing anything.
import type { JSONContent } from '@tiptap/react'
import type { Block } from '../../src/content/articles.ts'
import { featureSources } from '../../src/content/images.ts'

type Mark = { type: string; attrs?: Record<string, unknown> }

function inline(text: string): JSONContent[] {
  const out: JSONContent[] = []
  const re = /\[(.+?)\]\((.+?)\)|\*\*(.+?)\*\*|\*(.+?)\*/g
  let last = 0
  for (const m of text.matchAll(re)) {
    if (m.index! > last) out.push({ type: 'text', text: text.slice(last, m.index) })
    if (m[1]) out.push({ type: 'text', text: m[1], marks: [{ type: 'link', attrs: { href: m[2] } }] })
    else if (m[3]) out.push({ type: 'text', text: m[3], marks: [{ type: 'bold' }] })
    else out.push({ type: 'text', text: m[4], marks: [{ type: 'italic' }] })
    last = m.index! + m[0].length
  }
  if (last < text.length) out.push({ type: 'text', text: text.slice(last) })
  return out
}

const paragraph = (text: string): JSONContent => ({ type: 'paragraph', content: text ? inline(text) : undefined })

export function blocksToDoc(blocks: Block[]): JSONContent {
  return {
    type: 'doc',
    content: blocks.map((b): JSONContent => {
      if (typeof b === 'string') return paragraph(b)
      switch (b.type) {
        case 'heading':
          return { type: 'heading', attrs: { level: 2 }, content: inline(b.text) }
        case 'quote':
          return { type: 'blockquote', content: [paragraph(b.text)] }
        case 'list':
          return { type: 'bulletList', content: b.items.map((t) => ({ type: 'listItem', content: [paragraph(t)] })) }
        case 'image':
          return { type: 'picture', attrs: { photo: b.photo, caption: b.caption, credit: b.credit, src: featureSources(b.photo).src } }
      }
    }),
  }
}

function text(node: JSONContent | undefined): string {
  return (node?.content ?? [])
    .map((n) => {
      if (n.type === 'hardBreak') return ' '
      let t = n.text ?? ''
      if (!t.trim()) return t
      const marks = (n.marks ?? []) as Mark[]
      const link = marks.find((m) => m.type === 'link')
      if (link) return `[${t}](${link.attrs?.href})`
      // Keep the spaces outside the stars, or the site would not read them as bold.
      const [, lead, core, tail] = t.match(/^(\s*)(.*?)(\s*)$/s)!
      t = core
      if (marks.some((m) => m.type === 'italic')) t = `*${t}*`
      if (marks.some((m) => m.type === 'bold')) t = `**${t}**`
      return lead + t + tail
    })
    .join('')
    .replace(/\*\*\*\*/g, '')
}

export function docToBlocks(doc: JSONContent): Block[] {
  const blocks: Block[] = []
  for (const node of doc.content ?? []) {
    switch (node.type) {
      case 'paragraph': {
        const t = text(node).trim()
        if (t) blocks.push(t)
        break
      }
      case 'heading': {
        const t = text(node).replace(/\*/g, '').trim()
        if (t) blocks.push({ type: 'heading', text: t })
        break
      }
      case 'blockquote': {
        const t = (node.content ?? []).map(text).join(' ').replace(/\*/g, '').trim()
        if (t) blocks.push({ type: 'quote', text: t })
        break
      }
      case 'bulletList':
      case 'orderedList': {
        const items = (node.content ?? []).map((li) => (li.content ?? []).map(text).join(' ').trim()).filter(Boolean)
        if (items.length) blocks.push({ type: 'list', items })
        break
      }
      case 'picture': {
        const a = node.attrs ?? {}
        if (a.photo) blocks.push({ type: 'image', photo: a.photo, caption: a.caption ?? '', credit: a.credit ?? '' })
        break
      }
    }
  }
  return blocks
}

/** Plain words of a body, for the reading time. */
export const wordCount = (blocks: Block[]) =>
  blocks
    .map((b) => (typeof b === 'string' ? b : b.type === 'list' ? b.items.join(' ') : b.type === 'image' ? '' : b.text))
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length

const latin: Record<string, string> = {
  א: 'a', ב: 'b', ג: 'g', ד: 'd', ה: 'h', ו: 'v', ז: 'z', ח: 'h', ט: 't', י: 'y', כ: 'k', ך: 'k', ל: 'l', מ: 'm', ם: 'm',
  נ: 'n', ן: 'n', ס: 's', ע: 'a', פ: 'p', ף: 'f', צ: 'tz', ץ: 'tz', ק: 'k', ר: 'r', ש: 'sh', ת: 't',
}
/** An address for a new article, made from its title. It can be changed before the first save. */
export const slugify = (title: string) =>
  [...title.toLowerCase()]
    .map((c) => latin[c] ?? c)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)

/** The highlighted quote always sits in the middle of the article. Never right after a heading. */
export function placeHighlight(blocks: Block[], text: string): Block[] {
  const out = [...blocks]
  let at = Math.ceil(out.length / 2)
  while (at > 0 && typeof out[at - 1] === 'object' && (out[at - 1] as { type: string }).type === 'heading') at--
  out.splice(at, 0, { type: 'quote', text })
  return out
}

/** Takes the highlighted quote (the first quote in the body) out of the body. */
export function splitHighlight(blocks: Block[]): { highlight: string; rest: Block[] } {
  const i = blocks.findIndex((b) => typeof b === 'object' && b.type === 'quote')
  if (i < 0) return { highlight: '', rest: blocks }
  return { highlight: (blocks[i] as { text: string }).text, rest: blocks.filter((_, k) => k !== i) }
}
