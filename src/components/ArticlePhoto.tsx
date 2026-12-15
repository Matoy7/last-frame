import './ArticlePhoto.css'

interface Props {
  src: string
  srcSet?: string
  sizes: string
  caption: string
  credit: string
  /** Full-bleed picture that opens the article. */
  hero?: boolean
  focus?: string
}

/** Black-and-white picture with its caption and credit. */
export function ArticlePhoto({ caption, credit, hero = false, focus, ...image }: Props) {
  return (
    <figure className={`article-photo${hero ? ' article-photo--hero' : ''}`}>
      <img
        {...image}
        alt={caption}
        style={focus ? { objectPosition: focus } : undefined}
        loading={hero ? undefined : 'lazy'}
        fetchPriority={hero ? 'high' : undefined}
      />
      <figcaption>
        {caption} <span aria-hidden="true">|</span> צילום: {credit}
      </figcaption>
    </figure>
  )
}
