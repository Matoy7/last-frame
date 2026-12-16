import './ArticlePhoto.css'

interface Props {
  src: string
  srcSet?: string
  sizes: string
  caption: string
  credit?: string
  /** The word before the credit. */
  creditLabel?: string
  /** Where the picture came from. */
  creditUrl?: string
  /** Full-bleed picture that opens the article. */
  hero?: boolean
  focus?: string
  /** Keeps the picture's own colours. */
  color?: boolean
}

/** Picture with its caption and credit, in black and white unless `color` is set. */
export function ArticlePhoto({ caption, credit, creditLabel = 'צילום', creditUrl, hero = false, focus, color = false, ...image }: Props) {
  return (
    <figure className={`article-photo${hero ? ' article-photo--hero' : ''}${color ? ' article-photo--color' : ''}`}>
      <img
        {...image}
        alt={caption}
        style={focus ? { objectPosition: focus } : undefined}
        loading={hero ? undefined : 'lazy'}
        fetchPriority={hero ? 'high' : undefined}
      />
      <figcaption>
        {caption}
        {credit && (
          <>
            {' '}
            <span aria-hidden="true">|</span> {creditLabel}: {creditUrl ? <a href={creditUrl}>{credit}</a> : credit}
          </>
        )}
      </figcaption>
    </figure>
  )
}
