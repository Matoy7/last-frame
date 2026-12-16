import type { Article, Section } from './articles.ts'
import type { ReviewerId } from './reviewers.ts'

const stills = import.meta.glob<string>('../assets/stills/*.webp', { eager: true, import: 'default', query: '?url' })
const thumbs = import.meta.glob<string>('../assets/thumbs/*.webp', { eager: true, import: 'default', query: '?url' })
const features = import.meta.glob<string>('../assets/features/*.webp', { eager: true, import: 'default', query: '?url' })
const portraits = import.meta.glob<string>('../assets/portraits/*.webp', { eager: true, import: 'default', query: '?url' })
const faces = import.meta.glob<string>('../assets/reviewers/*.webp', { eager: true, import: 'default', query: '?url' })

export function stillSources(name: string) {
  const small = stills[`../assets/stills/${name}-564.webp`]
  const large = stills[`../assets/stills/${name}-1128.webp`]
  return { src: large, srcSet: `${small} 564w, ${large} 1128w` }
}

export function featureSources(name: string) {
  const small = features[`../assets/features/${name}-720.webp`]
  const large = features[`../assets/features/${name}-1440.webp`]
  return { src: large, srcSet: `${small} 720w, ${large} 1440w` }
}

export function thumbUrl(article: Article): string | undefined {
  if (article.thumb) return thumbs[`../assets/thumbs/${article.thumb}.webp`]
  if (article.wide) return features[`../assets/features/${article.wide}-720.webp`]
  if (article.still) return stills[`../assets/stills/${article.still}-564.webp`]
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
export const reviewerUrl = (id: ReviewerId) => faces[`../assets/reviewers/${id}.webp`]

/** Cinema photographs for articles that only have a thumbnail, which is too small for a hero. */
const sectionPhoto: Record<Section, { photo: string; caption: string }> = {
  reviews: { photo: 'theatre', caption: 'אולם קולנוע, רגע לפני שהסרט מתחיל' },
  events: { photo: 'premiere', caption: 'הכניסה לקולנוע בערב בכורה' },
  opinion: { photo: 'archive', caption: 'גלילי פילם בארכיון' },
}

/**
 * Photographs from outside, toned and cropped for the site: subject, photographer and licence.
 * They show the world of the film, not the film. New ones need an entry here.
 */
const photoCredits: Record<string, { caption: string; credit: string; creditUrl: string }> = {
  projector: { caption: 'מקרנת פילם בפעולה', credit: 'הדמיה', creditUrl: '' },
  odyssey: { caption: 'ים סוער מול חוף סלעי', credit: 'George Hiles, CC0', creditUrl: 'https://commons.wikimedia.org/wiki/File:Rough_ocean_crashing_on_rocks_(Unsplash).jpg' },
  backrooms: { caption: 'מסדרון ריק ואור בקצה', credit: 'Daniel Tseng, CC0', creditUrl: 'https://commons.wikimedia.org/wiki/File:Daniel_Tseng_2016_(Unsplash).jpg' },
  'toy-story': { caption: 'דובי שנשאר בשדה', credit: 'Alex Blăjan, CC0', creditUrl: 'https://commons.wikimedia.org/wiki/File:Caracal,_Romania_(Unsplash_Um5EqWth3JQ).jpg' },
}

export function heroPhoto(article: Article) {
  const credit = 'הדמיה'
  if (article.wide) return { ...featureSources(article.wide), ...photoCredits[article.wide] }
  if (article.still) return { ...stillSources(article.still), caption: 'תמונת אווירה', credit }
  const { photo, caption } = sectionPhoto[article.section]
  return { ...featureSources(photo), caption, credit }
}
