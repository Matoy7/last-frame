import type { Article } from './articles.ts'
import type { ReviewerId } from './reviewers.ts'

const stills = import.meta.glob<string>('../assets/stills/*.webp', { eager: true, import: 'default', query: '?url' })
const thumbs = import.meta.glob<string>('../assets/thumbs/*.webp', { eager: true, import: 'default', query: '?url' })
const features = import.meta.glob<string>('../assets/features/*.webp', { eager: true, import: 'default', query: '?url' })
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
  if (article.still) return stills[`../assets/stills/${article.still}-564.webp`]
  if (article.wide) return features[`../assets/features/${article.wide}-720.webp`]
  return undefined
}

export const reviewerUrl = (id: ReviewerId) => faces[`../assets/reviewers/${id}.webp`]
