// Keeps the site on its design system: every style sheet may use only the values in tokens.css.
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'

const src = new URL('../src/', import.meta.url).pathname
const files = (await readdir(src, { recursive: true })).filter((f) => f.endsWith('.css') && !f.endsWith('tokens.css'))

const rules = [
  [/(?<![\w-])(font-size|line-height|letter-spacing|font-family):(?!\s*var\(--tracking-title\))/, 'use one of the --type styles with "font"'],
  [/(?<![\w-])font:(?!\s*(italic )?var\(--type-|\s*inherit)/, 'use one of the --type styles'],
  [/font-weight:(?!\s*var\(--weight-)/, 'use a --weight'],
  [/#[0-9a-f]{3,8}\b(?!\s*\d+%)|\brgba?\(|\bhsla?\(/i, 'use a --color'],
  [/border-radius:(?!\s*(var\(--radius-|50%|inherit|0))/, 'use a --radius'],
  [/\d(rem|em)\b/, 'use px on the 8-point grid, or a token'],
]

const problems = []
for (const file of files) {
  const css = (await readFile(join(src, file), 'utf8')).replace(/\/\*.*?\*\//gs, (c) => c.replace(/[^\n]/g, ' '))
  css.split('\n').forEach((line, i) => {
    const report = (why) => problems.push(`src/${file}:${i + 1}  ${line.trim()}  (${why})`)
    for (const [pattern, why] of rules) if (pattern.test(line)) report(why)
    if (/@media|@container|clip-path/.test(line)) return
    for (const [, n] of line.matchAll(/(?<![\w.#-])-?(\d*\.?\d+)px/g)) if (Number(n) % 8) report('sizes are multiples of 8, or a token')
  })
}
if (problems.length) {
  console.error(`Outside the design system:\n${problems.join('\n')}`)
  process.exit(1)
}
console.log(`Design system: ${files.length} style sheets, no values outside tokens.css`)
