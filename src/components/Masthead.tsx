import { site } from '../content/site.ts'
import { CameraIllustration } from './Illustrations.tsx'
import { Wordmark } from './Wordmark.tsx'
import './Masthead.css'

/** The magazine's nameplate: camera, name and subtitle. Phones show the name in the header instead. */
export function Masthead() {
  return (
    <div className="masthead">
      <h1>
        <span className="visually-hidden">{site.name}</span>
        <span className="masthead__name">
          <CameraIllustration className="masthead__camera" />
          <Wordmark className="masthead__wordmark" />
        </span>
      </h1>
      <p>{site.subtitle}</p>
    </div>
  )
}
