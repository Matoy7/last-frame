// GitHub Pages has no SPA rewrites. Writing a copy of index.html for every known route
// makes deep links answer 200 with the right <title>; 404.html covers everything else.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { articles, articlePath, articleTitle } from '../src/content/articles.ts'
import { pages, site } from '../src/content/site.ts'

const dist = new URL('../dist/', import.meta.url).pathname
const html = await readFile(join(dist, 'index.html'), 'utf8')
const withTitle = (title) => html.replace(/<title>.*?<\/title>/, `<title>${title} | ${site.name}</title>`)

const routes = [
  ...pages.filter((p) => p.path !== '/').map((p) => [p.path, p.title]),
  ...articles.map((a) => [articlePath(a), articleTitle(a)]),
]
for (const [path, title] of routes) {
  await mkdir(join(dist, path), { recursive: true })
  await writeFile(join(dist, path, 'index.html'), withTitle(title))
}
await writeFile(join(dist, '404.html'), withTitle('הדף לא נמצא'))
console.log(`Prerendered ${routes.length} routes + 404.html`)
