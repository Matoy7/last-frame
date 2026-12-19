import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import type { Block } from '../content/articles.ts'
import { featureSources } from '../content/images.ts'
import { ArticlePhoto } from './ArticlePhoto.tsx'
import './ArticleBody.css'

/** **Bold** and *italics*. Splitting on two groups yields text, bold, italics, text… */
const withEmphasis = (text: string) =>
  text.split(/\*\*(.+?)\*\*|\*(.+?)\*/).map((part, i) => {
    if (i % 3 === 0 || !part) return part
    return i % 3 === 1 ? <strong key={i}>{part}</strong> : <em key={i}>{part}</em>
  })

/** Turns [text](/path) into links. Splitting on two groups yields text, label, path, text… */
function withLinks(text: string) {
  return text.split(/\[(.+?)\]\((.+?)\)/).map((part, i, parts) => {
    if (i % 3 === 0) return <Fragment key={i}>{withEmphasis(part)}</Fragment>
    if (i % 3 === 2) return null
    const to = parts[i + 1]
    return to.startsWith('/') ? (
      <Link key={i} to={to}>
        {part}
      </Link>
    ) : (
      <a key={i} href={to}>
        {part}
      </a>
    )
  })
}

function BodyBlock({ block }: { block: Block }) {
  if (typeof block === 'string') return <p>{withLinks(block)}</p>
  switch (block.type) {
    case 'heading':
      return <h2>{block.text}</h2>
    case 'list':
      return (
        <ul>
          {block.items.map((item, i) => (
            <li key={i}>{withLinks(item)}</li>
          ))}
        </ul>
      )
    case 'quote':
      return (
        <blockquote>
          <p>{block.text}</p>
        </blockquote>
      )
    case 'image':
      return (
        <ArticlePhoto
          {...featureSources(block.photo)}
          sizes="(min-width: 1060px) 960px, 100vw"
          caption={block.caption}
          credit={block.credit}
        />
      )
  }
}

export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="article-body">
      {blocks.map((block, i) => (
        <BodyBlock key={i} block={block} />
      ))}
    </div>
  )
}
