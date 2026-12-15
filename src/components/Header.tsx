import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { findArticle, sectionPath } from '../content/articles.ts'
import { footerColumns, navItems, site } from '../content/site.ts'
import { CloseIcon, MenuIcon, SearchIcon } from './Icons.tsx'
import { CameraIllustration } from './Illustrations.tsx'
import { SearchDialog } from './SearchDialog.tsx'
import { Wordmark } from './Wordmark.tsx'
import './Header.css'

export function Header() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const article = findArticle(pathname.match(/^\/article\/([^/]+)/)?.[1])
  const menuButton = useRef<HTMLButtonElement>(null)
  const siteMenu = useRef<HTMLElement>(null)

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
    // The desktop menu floats over the page, so a click anywhere else closes it.
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node
      const floating = siteMenu.current?.offsetParent
      if (floating && !siteMenu.current?.contains(target) && !menuButton.current?.contains(target)) setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [menuOpen])

  const variant = article ? ' header--article' : pathname === '/' ? ' header--home' : ' header--inner'

  return (
    <header className={`header${variant}`}>
      <button
        ref={menuButton}
        type="button"
        className="header__button header__menu"
        aria-label={menuOpen ? 'סגירת התפריט' : 'פתיחת התפריט'}
        aria-expanded={menuOpen}
        aria-controls="main-nav site-menu"
        onClick={() => setMenuOpen((v) => !v)}
      >
        {menuOpen ? <CloseIcon /> : <MenuIcon />}
      </button>

      {/* Desktop shows the main navigation in the bar, so there the button opens every section of the site. */}
      <nav ref={siteMenu} id="site-menu" className={`header__sections${menuOpen ? ' is-open' : ''}`} aria-label="כל המדורים">
        {footerColumns.map((column) => (
          <div key={column.title}>
            <h2>{column.title}</h2>
            <ul>
              {column.links.map((l) => (
                <li key={l.path}>
                  <NavLink to={l.path} onClick={() => setMenuOpen(false)}>
                    {l.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <Link to="/" className="header__brand" aria-label={`${site.name}, לדף הבית`}>
        <CameraIllustration className="header__camera" />
        <Wordmark className="header__wordmark" />
      </Link>

      <nav id="main-nav" className={`header__nav${menuOpen ? ' is-open' : ''}`} aria-label="ניווט ראשי">
        <ul>
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.path === '/'}
                className={article && sectionPath[article.section] === item.path ? 'active' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {item.nav}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <button
        type="button"
        className="header__button header__search"
        aria-label="חיפוש באתר"
        aria-haspopup="dialog"
        onClick={() => setSearchOpen(true)}
      >
        <SearchIcon />
      </button>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  )
}
