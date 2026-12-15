import { site } from '../content/site.ts'
import { Wordmark } from './Wordmark.tsx'
import './Masthead.css'

export function Masthead() {
  return (
    <h1 className="masthead">
      <span className="visually-hidden">{site.name}</span>
      <Wordmark className="masthead__line masthead__line--full" />
      <Wordmark view="first" className="masthead__line masthead__line--split" />
      <Wordmark view="second" className="masthead__line masthead__line--split" />
    </h1>
  )
}
