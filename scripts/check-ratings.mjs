// Fails the build when a score is not a whole or half star from 0.5 to 5, or sits on something that is not a review.
// A review without a score is fine: it shows no stars.
import { readdir, readFile } from 'node:fs/promises'

const dir = new URL('../content/articles/', import.meta.url)
const problems = []
let rated = 0
for (const file of (await readdir(dir)).filter((f) => f.endsWith('.json'))) {
  const a = JSON.parse(await readFile(new URL(file, dir), 'utf8'))
  if (a.score === undefined) continue
  rated += 1
  if (a.section !== 'reviews') problems.push(`${file}: only reviews can have a score`)
  if (!(typeof a.score === 'number' && a.score >= 0.5 && a.score <= 5 && Number.isInteger(a.score * 2))) problems.push(`${file}: score must be 0.5 to 5 in steps of 0.5, got ${a.score}`)
  if ('externalRating' in a) problems.push(`${file}: stars come from the magazine's score, not from outside ratings`)
}
if (problems.length) {
  console.error(`Ratings: ${problems.length} problem(s)\n- ${problems.join('\n- ')}`)
  process.exit(1)
}
console.log(`Ratings: ${rated} review(s) scored`)
