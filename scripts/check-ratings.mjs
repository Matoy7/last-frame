// Fails the build when a review carries a rating that is incomplete or from the wrong place,
// and checks the weighting on known cases. A review without externalRating is fine: it shows no stars.
import { readdir, readFile } from 'node:fs/promises'
import { blendedStars } from '../src/content/rating.ts'

const problems = []
const fail = (message) => problems.push(message)

// Rotten Tomatoes 55% and IMDb 45%, each moved to a scale of 5, rounded once to a half star, a tie going up.
const stars = (tomatometer, imdb) => blendedStars({ imdb: { score: imdb }, rottenTomatoes: { tomatometer } })
for (const [tomatometer, imdb, want] of [
  [100, 10, 5],
  [0, 0, 0],
  [87, 7.0, 4], // 3.9675
  [75, 7.5, 4], // exactly 3.75: a tie, up
  [65, 6.5, 3.5], // exactly 3.25: a tie, up
  [74, 7.5, 3.5], // 3.7225
  [70, 7.0, 3.5], // exactly 3.5
]) {
  const got = stars(tomatometer, imdb)
  if (got !== want) fail(`weighting: Tomatometer ${tomatometer}% and IMDb ${imdb} gave ${got}, expected ${want}`)
}

const dir = new URL('../content/articles/', import.meta.url)
const today = new Date().toISOString().slice(0, 10)
let rated = 0
for (const file of (await readdir(dir)).filter((f) => f.endsWith('.json'))) {
  const a = JSON.parse(await readFile(new URL(file, dir), 'utf8'))
  const r = a.externalRating
  if (!r) continue
  const at = (m) => fail(`${file}: ${m}`)
  rated += 1
  if (a.section !== 'reviews') at('only reviews can carry externalRating')
  const f = r.film ?? {}
  if (!f.title || !Number.isInteger(f.year) || !f.director || !/^tt\d{7,}$/.test(f.imdbId ?? '')) at('film needs title, year, director and imdbId')
  if (!(typeof r.imdb?.score === 'number' && r.imdb.score >= 0 && r.imdb.score <= 10)) at('imdb.score must be a number from 0 to 10')
  if (Math.abs(r.imdb?.score * 10 - Math.round(r.imdb?.score * 10)) > 1e-9) at('imdb.score has one decimal at most')
  if (!(r.rottenTomatoes?.tomatometer >= 0 && r.rottenTomatoes.tomatometer <= 100 && Number.isInteger(r.rottenTomatoes.tomatometer))) at('rottenTomatoes.tomatometer must be a whole percent')
  if (!r.imdb?.url?.startsWith(`https://www.imdb.com/title/${f.imdbId}`)) at('imdb.url must be the title page of imdbId')
  if (!/^https:\/\/www\.rottentomatoes\.com\/m\/[a-z0-9_]+\/?$/.test(r.rottenTomatoes?.url ?? '')) at('rottenTomatoes.url must be a movie page')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.checked ?? '') || r.checked > today) at('checked must be a past or present date, YYYY-MM-DD')
}

if (problems.length) {
  console.error(`Ratings: ${problems.length} problem(s)\n- ${problems.join('\n- ')}`)
  process.exit(1)
}
console.log(`Ratings: weighting checks passed, ${rated} review(s) rated`)
