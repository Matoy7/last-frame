import type { Article, Section } from './articles.ts'
import type { ReviewerId } from './reviewers.ts'

const stills = import.meta.glob<string>('../assets/stills/*.webp', { eager: true, import: 'default', query: '?url' })
const thumbs = import.meta.glob<string>('../assets/thumbs/*.webp', { eager: true, import: 'default', query: '?url' })
const features = import.meta.glob<string>('../assets/features/*.webp', { eager: true, import: 'default', query: '?url' })
const portraits = import.meta.glob<string>('../assets/portraits/*.webp', { eager: true, import: 'default', query: '?url' })
const faces = import.meta.glob<string>('../assets/reviewers/*.webp', { eager: true, import: 'default', query: '?url' })

/** Pictures the admin has not published yet, shown in its preview: name to address. */
export const previewImages = new Map<string, string>()

export function stillSources(name: string) {
  const preview = previewImages.get(name)
  if (preview) return { src: preview, srcSet: undefined }
  const small = stills[`../assets/stills/${name}-564.webp`]
  const large = stills[`../assets/stills/${name}-1128.webp`]
  return { src: large, srcSet: `${small} 564w, ${large} 1128w` }
}

export function featureSources(name: string) {
  const preview = previewImages.get(name)
  if (preview) return { src: preview, srcSet: undefined }
  const small = features[`../assets/features/${name}-720.webp`]
  const large = features[`../assets/features/${name}-1440.webp`]
  // Optional, for pictures sharp enough to fill a large or dense screen.
  const huge = features[`../assets/features/${name}-2400.webp`]
  return { src: large, srcSet: `${small} 720w, ${large} 1440w${huge ? `, ${huge} 2400w` : ''}` }
}

/** Reviews wait for their own picture: nothing stands in for it. */
export const awaitsPicture = (a: Article) => a.section === 'reviews' && !a.still && !a.wide && !a.thumb

export function thumbUrl(article: Article): string | undefined {
  if (article.thumb) return thumbs[`../assets/thumbs/${article.thumb}.webp`]
  if (article.wide) return features[`../assets/features/${article.wide}-720.webp`]
  if (article.still) return stills[`../assets/stills/${article.still}-564.webp`]
  // Opinion pieces with no picture of their own take the cinema photograph their listing page already shows.
  if (article.section === 'opinion' && article.photo) return features[`../assets/features/${article.photo}-720.webp`]
  return undefined
}

/** The large picture of a listing page: the same subject as on the cards, or a cinema photograph when the article has none. */
export function listingPhoto(article: Article): { src: string; srcSet?: string } {
  if (article.thumb) return { src: thumbUrl(article)! }
  if (article.wide) return featureSources(article.wide)
  if (article.still) return stillSources(article.still)
  if (article.photo) return featureSources(article.photo)
  return featureSources(sectionPhoto[article.section].photo)
}

/** The large portrait of the about page. The small round one is reviewerUrl. */
export const portraitUrl = (id: ReviewerId) => portraits[`../assets/portraits/${id}.webp`]
export const reviewerUrl = (id: ReviewerId) => previewImages.get(`reviewer:${id}`) ?? faces[`../assets/reviewers/${id}.webp`]

/** Cinema photographs for articles that only have a thumbnail, which is too small for a hero. */
const sectionPhoto: Record<Section, { photo: string; caption: string }> = {
  reviews: { photo: 'theatre', caption: 'אולם קולנוע, רגע לפני שהסרט מתחיל' },
  events: { photo: 'premiere', caption: 'הכניסה לקולנוע בערב בכורה' },
  opinion: { photo: 'archive', caption: 'גלילי פילם בארכיון' },
}

interface PictureNote {
  caption: string
  credit?: string
  creditUrl?: string
  /** Replaces the word before the credit, for pictures that are not photographs. */
  creditLabel?: string
}

/** Caption and credit of the `wide` pictures. Without an entry the picture is a still of the film. */
const pictureNotes: Record<string, PictureNote> = {
  projector: { caption: 'מקרנת פילם בפעולה', credit: 'הדמיה' },
  haifa: { caption: 'הקרנה תחת כיפת השמיים על הכרמל', credit: 'הדמיה' },
  jerusalem: { caption: 'ערב פתיחה למרגלות חומות העיר העתיקה', credit: 'הדמיה' },
  cannes: { caption: 'השטיח האדום מול מפרץ קאן', credit: 'הדמיה' },
  'sci-fi': { caption: 'אסטרונאוט על כוכב לכת מדברי', credit: 'הדמיה' },
  'coming-of-age': { caption: 'סוף הקיץ, על הגבעה שמעל העיירה', credit: 'הדמיה' },
}

export function heroPhoto(article: Article) {
  const credit = 'הדמיה'
  if (article.wide && article.heroCaption) return { ...featureSources(article.wide), caption: article.heroCaption, credit: article.heroCredit }
  if (article.wide) return { ...featureSources(article.wide), ...(pictureNotes[article.wide] ?? { caption: `מתוך ${article.lines.join(' ')}` }) }
  if (article.still) return { ...stillSources(article.still), caption: 'תמונת אווירה', credit }
  const { photo, caption } = sectionPhoto[article.section]
  return { ...featureSources(photo), caption, credit }
}
