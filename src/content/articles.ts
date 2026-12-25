import type { ReviewerId } from './reviewers.ts'
import data from './data.json' with { type: 'json' }

export type Section = 'reviews' | 'opinion' | 'events'
/** Cross-section categories listed in the footer. */
export type Category = 'israeli' | 'world' | 'documentary'

/** Page that lists each section; its navigation item is highlighted on the section's articles. */
export const sectionPath: Record<Section, string> = {
  reviews: '/reviews',
  opinion: '/opinions',
  events: '/events',
}

/** A paragraph is a plain string. Links are written [text](/path), bold text **like this**, italics *like this*. */
export type Block =
  | string
  | { type: 'heading'; text: string }
  | { type: 'quote'; text: string }
  /** Bulleted list; each item is written like a paragraph. */
  | { type: 'list'; items: string[] }
  /** Landscape picture from src/assets/features. As the last block it closes the article. */
  | { type: 'image'; photo: string; caption: string; credit: string }

export interface Article {
  slug: string
  section: Section
  /** Label shown next to the reading time. */
  kicker: string
  /** Title broken into the lines used by the cards. */
  lines: string[]
  /** Line under the title on the cards, and in link previews. The article page shows the deck only. */
  subtitle?: string
  /**
   * Title on the small cards (topics, listings, search): two words, plus a number if needed.
   * Every opinion piece has one. Reviews and events go by the name of the film or the event.
   */
  cardTitle?: string
  /** Description on the small cards, four words or more. The subtitle is used when it is long enough. */
  teaser?: string
  /** Publication day, YYYY-MM-DD. */
  date: string
  minutes: number
  reviewer: ReviewerId
  /** Final text by the magazine: no sample note and no sample comments. */
  final?: boolean
  /** File name in src/assets/stills or src/assets/thumbs. */
  still?: string
  thumb?: string
  /** Landscape picture in src/assets/features. */
  wide?: string
  /** Cinema photograph from src/assets/features, for listing pages, when the article has no picture of its own. */
  photo?: string
  /** Focal point of the hero picture, as a CSS object-position. */
  focus?: string
  categories?: Category[]
  /** Caption and credit of the hero picture, when it is not the default "מתוך" line. */
  heroCaption?: string
  heroCredit?: string
  /** The film under review, for the admin. */
  film?: { name: string; year?: number }
  /** The magazine's score for a review, 0.5 to 5 in halves. Shown under the title, on reviews only. */
  score?: number
  /** What the piece is about and how it looks at it, for the listing pages and search: two or three lines on desktop. */
  summary: string
  /** Short introduction under the headline, also shown on the homepage feature. */
  deck: string
  /** Sample editorial copy. Replace before launch. */
  body: Block[]
}

/** Written by the admin into content/, gathered by scripts/collect-content.mjs. */
export const articles = data.articles as Article[]

const bySlug = new Map(articles.map((a) => [a.slug, a]))

export function findArticle(slug: string | undefined) {
  return slug ? bySlug.get(slug) : undefined
}

/** Drafts and deleted articles drop out of the homepage choices instead of breaking the build. */
function pick(...slugs: string[]): Article[] {
  return slugs.map((slug) => bySlug.get(slug)).filter((a): a is Article => Boolean(a))
}

export const articleTitle = (a: Article) => a.lines.join(' ')
/** The two texts of every small card, the same on phones and desktop. */
export const cardTitle = (a: Article) => a.cardTitle ?? articleTitle(a)
export const cardText = (a: Article) => a.teaser ?? a.subtitle ?? ''
/** Title and subtitle on one line, for browser tabs, link previews and search. */
export const articleFullTitle = (a: Article) =>
  a.subtitle ? `${articleTitle(a)}${articleTitle(a).includes(':') ? ',' : ':'} ${a.subtitle}` : articleTitle(a)
/** Plain text of the running copy, for search. */
export const articleText = (a: Article) =>
  a.body
    .map((b) => (typeof b === 'string' ? b : b.type === 'image' ? b.caption : b.type === 'list' ? b.items.join(' ') : b.text))
    .map((t) => t.replace(/\[(.+?)\]\(.+?\)/g, '$1').replaceAll('*', ''))
    .join(' ')

export const isSample = (a: Article) => !a.final

export const articlePath = (a: Article) => `/article/${a.slug}`

/** Homepage curation, set in the admin. */
export const featured = pick(...data.home.featured)

export const spotlight = pick(data.home.spotlight)[0] ?? articles.find((a) => a.section === 'opinion') ?? articles[0]

export type TopicTone = 'cream' | 'lavender' | 'dark'
export interface Topic {
  tone: TopicTone
  lines: string[]
  /** Link to the whole section, on phones. */
  all: string
  path: string
  items: Article[]
}

const topicSection: Record<string, Section> = { '/reviews': 'reviews', '/events': 'events', '/opinions': 'opinion' }

/** The three newest of the section, newest first, without the article already shown large above. Same-day articles keep the order of the listing page. */
function newest(section: Section | undefined, count: number) {
  return articles
    .filter((a) => a.section === section && a.slug !== spotlight.slug)
    .map((a, i) => ({ a, i }))
    .sort((x, y) => y.a.date.localeCompare(x.a.date) || x.i - y.i)
    .slice(0, count)
    .map((x) => x.a)
}

export const topics: Topic[] = data.home.topics.map((t) => ({
  ...t,
  tone: t.tone as TopicTone,
  items: topicSection[t.path] ? newest(topicSection[t.path], 3) : pick(...t.items),
}))
