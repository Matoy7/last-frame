import { lazy, Suspense, useEffect, useRef } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/Footer.tsx'
import { Header } from './components/Header.tsx'
import { ReviewCardShape } from './components/ReviewCard.tsx'
import { articleFullTitle, findArticle } from './content/articles.ts'
import { pages, redirects, site } from './content/site.ts'
import { AboutPage } from './pages/AboutPage.tsx'
import { ArticlePage } from './pages/ArticlePage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { ListingPage } from './pages/ListingPage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { TopicsPage } from './pages/TopicsPage.tsx'

const DesignSystemPage = lazy(() => import('./pages/DesignSystemPage.tsx'))

function documentTitle(pathname: string) {
  const path = pathname.replace(/(.)\/$/, '$1')
  if (path === '/') return `${site.name} | ${site.tagline}`
  const article = path.startsWith('/article/') ? findArticle(path.slice('/article/'.length)) : undefined
  const title = article ? articleFullTitle(article) : pages.find((p) => p.path === path)?.title
  return `${title ?? 'הדף לא נמצא'} | ${site.name}`
}

export function App() {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const firstRender = useRef(true)

  useEffect(() => {
    document.title = documentTitle(pathname)
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <>
      <div className="page">
        <ReviewCardShape />
        <Header />
        <main id="main" ref={main} tabIndex={-1}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/reviews" element={<ListingPage title="ביקורות" section="reviews" />} />
            <Route path="/opinions" element={<ListingPage title="דעות" section="opinion" />} />
            <Route path="/events" element={<ListingPage title="אירועים" section="events" />} />
            {Object.entries(redirects).map(([from, to]) => (
              <Route key={from} path={from} element={<Navigate to={to} replace />} />
            ))}
            <Route path="/topics" element={<TopicsPage />} />
            <Route path="/israeli" element={<ListingPage title="קולנוע ישראלי" category="israeli" />} />
            <Route path="/world" element={<ListingPage title="קולנוע עולמי" category="world" />} />
            <Route path="/documentary" element={<ListingPage title="דוקומנטרי" category="documentary" />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/article/israeli-coming-of-age" element={<Navigate to="/article/coming-of-age" replace />} />
            <Route path="/article/haifa-festival-guide" element={<Navigate to="/article/haifa-what-to-see" replace />} />
            <Route path="/article/:slug" element={<ArticlePage />} />
            <Route
              path="/design-system"
              element={
                <Suspense>
                  <DesignSystemPage />
                </Suspense>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </div>
      <Footer />
    </>
  )
}
