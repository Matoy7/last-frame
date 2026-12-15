import { Link } from 'react-router-dom'
import { footerColumns, site, socialProfiles } from '../content/site.ts'
import { FacebookIcon, InstagramIcon, YouTubeIcon } from './Icons.tsx'
import { CameraIllustration } from './Illustrations.tsx'
import { Wordmark } from './Wordmark.tsx'
import './Footer.css'

const socialIcons = { facebook: FacebookIcon, instagram: InstagramIcon, youtube: YouTubeIcon }

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <Link to="/" className="footer__brand" aria-label={`${site.name} – ${site.tagline}, לדף הבית`}>
          <CameraIllustration className="footer__camera" />
          <Wordmark className="footer__wordmark" />
          <span className="footer__tagline" aria-hidden="true">
            {site.tagline}
          </span>
        </Link>

        {footerColumns.map((column) => (
          <nav key={column.title} className="footer__column" aria-label={column.title}>
            <h2>{column.title}</h2>
            <ul>
              {column.links.map((l) => (
                <li key={l.path}>
                  <Link to={l.path}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <ul className="footer__social" aria-label="רשתות חברתיות">
          {socialProfiles.map(({ id, label, url }) => {
            const Icon = socialIcons[id]
            return (
              <li key={id}>
                {url ? (
                  <a href={url} target="_blank" rel="noreferrer" aria-label={label}>
                    <Icon />
                  </a>
                ) : (
                  <span role="img" aria-label={label}>
                    <Icon />
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </footer>
  )
}
