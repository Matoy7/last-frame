// The small cards (topics, listings, search) keep one shape: a short title and a real description.
// Fails the build when an article breaks it. The fields are explained in src/content/articles.ts.
import { articles, cardText, cardTitle } from '../src/content/articles.ts'

const words = (s) => s.split(/\s+/).filter(Boolean)
const problems = articles.flatMap((a) => [
  ...(a.section === 'opinion' && !a.cardTitle ? [`${a.slug}: an opinion piece needs a cardTitle`] : []),
  ...(a.cardTitle && words(a.cardTitle).filter((w) => !/^\d+$/.test(w)).length > 2 ? [`${a.slug}: cardTitle is longer than two words and a number`] : []),
  ...(words(cardText(a)).length < 4 ? [`${a.slug}: the card description is under four words, set a teaser`] : []),
  // The summary of a review is the subtitle its writer gave it.
  ...(a.section !== 'reviews' && (a.summary.length < 100 || a.summary.length > 150) ? [`${a.slug}: the summary is ${a.summary.length} characters, keep it between 100 and 150`] : []),
])
if (problems.length) {
  console.error(`Card texts:\n${problems.join('\n')}`)
  process.exit(1)
}
for (const a of articles) if (process.argv.includes('--list')) console.log(`${cardTitle(a)} | ${cardText(a)}`)
console.log(`Card texts: ${articles.length} articles, all within the limits`)
