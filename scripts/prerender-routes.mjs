// GitHub Pages has no SPA rewrites. Writing a copy of index.html for every known route
// makes deep links answer 200 with the right <title>; 404.html covers everything else.
// WhatsApp and other apps read link previews from this HTML without running the site,
// so each page also gets its own description and share tags here.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { existsSync } from 'node:fs'
import sharp from 'sharp'
import { articles, articlePath, articleFullTitle, articleTitle, isSample } from '../src/content/articles.ts'
import { reviewers } from '../src/content/reviewers.ts'
import { reviewStars } from '../src/content/rating.ts'
import { pages, redirects, renamedArticles, site } from '../src/content/site.ts'

const dist = new URL('../dist/', import.meta.url).pathname
const template = await readFile(join(dist, 'index.html'), 'utf8')
// On GitHub the address comes from the Pages settings, so it follows a change of domain.
const root = (process.env.SITE_ORIGIN || site.origin) + (process.env.BASE_PATH ?? '/last-frame/')
const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const assets = new URL('../src/assets/', import.meta.url).pathname

/** The article's own picture, if it has one, as the file to make its share image from. */
function ownPicture(a) {
  const options = [
    a.wide && `features/${a.wide}-1440.webp`,
    a.still && `stills/${a.still}-1128.webp`,
    a.photo && `features/${a.photo}-1440.webp`,
    a.thumb && `thumbs/${a.thumb}.webp`,
  ].filter(Boolean)
  return options.map((f) => join(assets, f)).find((f) => existsSync(f))
}

/** 1200 x 630 share picture per article, cut from its own picture. Pages without one keep the site's picture. */
const shareImages = new Map()
await mkdir(join(dist, 'share'), { recursive: true })
for (const a of articles) {
  const file = ownPicture(a)
  if (!file) continue
  await sharp(file).resize(1200, 630, { fit: 'cover', position: sharp.strategy.attention }).jpeg({ quality: 82, mozjpeg: true }).toFile(join(dist, 'share', `${a.slug}.jpg`))
  shareImages.set(a.slug, `${root}share/${a.slug}.jpg`)
}

const urlOf = (path) => root + (path === '/' ? '' : `${path.slice(1)}/`)

/** Structured data for search engines: the site, and for articles a Review (with stars) or an Article. */
function structuredData(path, article) {
  const publisher = { '@type': 'Organization', name: site.name, url: root, logo: { '@type': 'ImageObject', url: `${root}icon-192.png` } }
  if (path === '/') return [{ '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: root, inLanguage: 'he', description: site.description, publisher }]
  if (!article) return []
  const base = {
    '@context': 'https://schema.org',
    headline: articleTitle(article),
    description: article.deck,
    inLanguage: 'he',
    datePublished: article.date,
    dateModified: article.date,
    mainEntityOfPage: urlOf(path),
    image: [shareImages.get(article.slug) ?? `${root}share.jpg`],
    author: { '@type': 'Person', name: reviewers[article.reviewer]?.name ?? site.name },
    publisher,
  }
  const stars = reviewStars(article)
  if (!stars) return [{ ...base, '@type': 'Article' }]
  return [{
    ...base,
    '@type': 'Review',
    itemReviewed: { '@type': 'Movie', name: articleTitle(article) },
    reviewRating: { '@type': 'Rating', ratingValue: stars, bestRating: 5, worstRating: 0.5 },
  }]
}

function render({ path, title, description = site.description, type = 'website', internal = false, article }) {
  const image = (article && shareImages.get(article.slug)) || `${root}share.jpg`
  const fullTitle = path === '/' ? `${site.name} | ${title}` : `${title} | ${site.name}`
  const tags = [
    ...(internal || (article && isSample(article)) ? [['name', 'robots', 'noindex']] : []),
    ['name', 'description', description],
    ['property', 'og:type', type],
    ['property', 'og:site_name', site.name],
    ['property', 'og:locale', 'he_IL'],
    ['property', 'og:title', path === '/' ? fullTitle : title],
    ['property', 'og:description', description],
    ...(path ? [['property', 'og:url', urlOf(path)]] : []),
    ['property', 'og:image', image],
    ['property', 'og:image:type', 'image/jpeg'],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['property', 'og:image:alt', article ? articleTitle(article) : site.name],
    ['name', 'twitter:card', 'summary_large_image'],
  ]
  const metas = tags.map(([kind, key, value]) => `<meta ${kind}="${key}" content="${escape(value)}" />`)
  const canonical = path ? [`<link rel="canonical" href="${escape(urlOf(path))}" />`] : []
  const json = structuredData(path, article).map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`)
  const html = [...metas, ...canonical, ...json].join('\n    ')
  // Replacement functions, so a $ in the copy is never read as a pattern.
  return template
    .replace(/<title>.*?<\/title>/, () => `<title>${escape(fullTitle)}</title>`)
    .replace('<!--share-->', () => html)
}

const routes = [
  ...pages,
  ...Object.entries(redirects).map(([path, to]) => ({ ...pages.find((p) => p.path === to), path })),
  ...articles.map((a) => ({ path: articlePath(a), title: articleFullTitle(a), description: a.deck, type: 'article', article: a })),
]
for (const route of routes) {
  await mkdir(join(dist, route.path), { recursive: true })
  await writeFile(join(dist, route.path, 'index.html'), render(route))
}
// An old article address answers with the new article's share tags and sends the reader on.
for (const [oldSlug, newSlug] of Object.entries(renamedArticles)) {
  const target = routes.find((r) => r.article?.slug === newSlug)
  if (!target) throw new Error(`renamedArticles: no article ${newSlug}`)
  const newUrl = urlOf(target.path)
  const stub = render(target)
    .replace(/<link rel="canonical"[^>]*>/, () => `<meta name="robots" content="noindex" />\n    <link rel="canonical" href="${escape(newUrl)}" />\n    <meta http-equiv="refresh" content="0; url=${escape(newUrl)}" />`)
    .replace('</head>', () => `<script>location.replace(${JSON.stringify(newUrl)})</script></head>`)
  await mkdir(join(dist, 'article', oldSlug), { recursive: true })
  await writeFile(join(dist, 'article', oldSlug, 'index.html'), stub)
}
const indexable = routes.filter((r) => !r.internal && !(r.article && isSample(r.article)) && !(r.path in redirects))
const entry = (r) => `  <url><loc>${urlOf(r.path)}</loc>${r.article ? `<lastmod>${r.article.date}</lastmod>` : ''}</url>`
await writeFile(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map(entry).join('\n')}\n</urlset>\n`)
await writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${root}sitemap.xml\n`)
await writeFile(join(dist, '404.html'), render({ title: 'הדף לא נמצא' }))
console.log(`Prerendered ${routes.length} routes + 404.html`)
