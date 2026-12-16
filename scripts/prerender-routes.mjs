// GitHub Pages has no SPA rewrites. Writing a copy of index.html for every known route
// makes deep links answer 200 with the right <title>; 404.html covers everything else.
// WhatsApp and other apps read link previews from this HTML without running the site,
// so each page also gets its own description and share tags here.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { articles, articlePath, articleFullTitle } from '../src/content/articles.ts'
import { pages, redirects, site } from '../src/content/site.ts'

const dist = new URL('../dist/', import.meta.url).pathname
const template = await readFile(join(dist, 'index.html'), 'utf8')
// On GitHub the address comes from the Pages settings, so it follows a change of domain.
const root = (process.env.SITE_ORIGIN || site.origin) + (process.env.BASE_PATH ?? '/last-frame/')
const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function render({ path, title, description = site.description, type = 'website', internal = false }) {
  const fullTitle = path === '/' ? `${site.name} | ${title}` : `${title} | ${site.name}`
  const tags = [
    ...(internal ? [['name', 'robots', 'noindex']] : []),
    ['name', 'description', description],
    ['property', 'og:type', type],
    ['property', 'og:site_name', site.name],
    ['property', 'og:locale', 'he_IL'],
    ['property', 'og:title', path === '/' ? fullTitle : title],
    ['property', 'og:description', description],
    ...(path ? [['property', 'og:url', root + (path === '/' ? '' : `${path.slice(1)}/`)]] : []),
    ['property', 'og:image', `${root}share.jpg`],
    ['property', 'og:image:type', 'image/jpeg'],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['property', 'og:image:alt', site.name],
    ['name', 'twitter:card', 'summary_large_image'],
  ]
  const html = tags.map(([kind, key, value]) => `<meta ${kind}="${key}" content="${escape(value)}" />`).join('\n    ')
  // Replacement functions, so a $ in the copy is never read as a pattern.
  return template
    .replace(/<title>.*?<\/title>/, () => `<title>${escape(fullTitle)}</title>`)
    .replace('<!--share-->', () => html)
}

const routes = [
  ...pages,
  ...Object.entries(redirects).map(([path, to]) => ({ ...pages.find((p) => p.path === to), path })),
  ...articles.map((a) => ({ path: articlePath(a), title: articleFullTitle(a), description: a.deck, type: 'article' })),
]
for (const route of routes) {
  await mkdir(join(dist, route.path), { recursive: true })
  await writeFile(join(dist, route.path, 'index.html'), render(route))
}
await writeFile(join(dist, '404.html'), render({ title: 'הדף לא נמצא' }))
console.log(`Prerendered ${routes.length} routes + 404.html`)
