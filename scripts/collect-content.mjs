// Gathers the content files the admin writes (content/) into one data file for the site.
// Drafts and articles dated in the future are left out until they are due.
import { readdir, readFile, writeFile } from 'node:fs/promises'

const root = new URL('../content/', import.meta.url)
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' })
const files = (await readdir(new URL('articles/', root))).filter((f) => f.endsWith('.json'))
const all = await Promise.all(files.map(async (f) => JSON.parse(await readFile(new URL(`articles/${f}`, root), 'utf8'))))
const articles = all
  .filter((a) => a.status === 'published' && a.date <= today)
  .sort((a, b) => a.position - b.position)
  .map(({ position, status, ...a }) => a)
const read = async (name) => JSON.parse(await readFile(new URL(name, root), 'utf8'))
const data = { articles, home: await read('home.json'), reviewers: await read('reviewers.json') }
await writeFile(new URL('../src/content/data.json', import.meta.url), JSON.stringify(data))
console.log(`Content: ${articles.length} of ${all.length} articles published`)
