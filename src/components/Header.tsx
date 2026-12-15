import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { navItems, site } from '../content/site.ts'
import { CloseIcon, MenuIcon, SearchIcon } from './Icons.tsx'
import { CameraIllustration } from './Illustrations.tsx'
import { SearchDialog } from './SearchDialog.tsx'
import { Wordmark } from './Wordmark.tsx'
import './Header.css'

export function Header() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setMenuOpen(false)
      menuButton.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <header className={`header${pathname === '/' ? '' : ' header--inner'}`}>
      <button
        ref={menuButton}
        type="button"
        className="header__button header__menu"
        aria-label={menuOpen ? 'סגירת התפריט' : 'פתיחת התפריט'}
        aria-expanded={menuOpen}
        aria-controls="main-nav"
        onClick={() => setMenuOpen((v) => !v)}
      >
        {menuOpen ? <CloseIcon /> : <MenuIcon />}
      </button>

      <button
        type="button"
        className="header__button header__search"
        aria-label="חיפוש באתר"
        aria-haspopup="dialog"
        onClick={() => setSearchOpen(true)}
      >
        <SearchIcon />
      </button>

      <CameraIllustration className="header__camera" />

      <nav id="main-nav" className={`header__nav${menuOpen ? ' is-open' : ''}`} aria-label="ניווט ראשי">
        <ul>
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink to={item.path} end={item.path === '/'} onClick={() => setMenuOpen(false)}>
                {item.nav}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <Link to="/" className="header__logo" aria-label={`${site.name} – ${site.tagline}, לדף הבית`}>
        <Wordmark />
        <span aria-hidden="true">{site.tagline}</span>
      </Link>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  )
}
