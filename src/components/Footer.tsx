import { Link } from 'react-router-dom'
import { navItems, site, socialProfiles } from '../content/site.ts'
import { FacebookIcon, InstagramIcon, YouTubeIcon } from './Icons.tsx'
import { CameraIllustration } from './Illustrations.tsx'
import { Wordmark } from './Wordmark.tsx'
import './Footer.css'

const socialIcons = { facebook: FacebookIcon, instagram: InstagramIcon, youtube: YouTubeIcon }

/** Mirrors the top of the site: the same name, subtitle and navigation, from the same source. */
export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <Link to="/" className="footer__name" aria-label={`${site.name}, לדף הבית`}>
            <CameraIllustration className="footer__camera" />
            <Wordmark className="footer__wordmark" />
          </Link>
          <p>{site.subtitle}</p>
        </div>

        <nav aria-label="ניווט תחתון">
          <ul className="footer__nav">
            {navItems.map((item) => (
              <li key={item.path}>
                <Link to={item.path}>{item.nav}</Link>
              </li>
            ))}
          </ul>
        </nav>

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
