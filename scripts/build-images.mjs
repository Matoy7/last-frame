// Makes the site's picture sizes from the pictures uploaded in the admin (content/uploads).
// A landscape picture becomes features/name-720/-1440/-2400 for heroes and rows, and a portrait
// crop stills/name-564/-1128 for review cards. A writer's photo becomes the about-page portrait
// and the round avatar. Crops keep the most interesting part of the picture. Done once per file.
import { existsSync } from 'node:fs'
import { readdir } from 'node:fs/promises'

const list = (url) => readdir(url).catch(() => [])
import sharp from 'sharp'

const uploads = new URL('../content/uploads/', import.meta.url)
const assets = new URL('../src/assets/', import.meta.url)
const isPicture = (f) => /\.(jpe?g|png|webp|avif)$/i.test(f)
const out = (dir, file) => new URL(`${dir}/${file}`, assets).pathname
let made = 0

async function make(input, target, resize) {
  if (existsSync(target)) return
  await sharp(input).rotate().resize(resize).webp({ quality: 84 }).toFile(target)
  made++
}

for (const file of (await list(uploads)).filter(isPicture)) {
  const input = new URL(file, uploads).pathname
  const name = file.replace(/\.[^.]+$/, '')
  for (const width of [720, 1440, 2400]) await make(input, out('features', `${name}-${width}.webp`), { width })
  for (const width of [564, 1128]) await make(input, out('stills', `${name}-${width}.webp`), { width, height: Math.round((width * 864) / 564), fit: 'cover', position: sharp.strategy.attention })
}
for (const file of (await list(new URL('reviewers/', uploads))).filter(isPicture)) {
  const input = new URL(`reviewers/${file}`, uploads).pathname
  const id = file.replace(/\.[^.]+$/, '')
  await make(input, out('portraits', `${id}.webp`), { width: 576, height: 528, fit: 'cover', position: sharp.strategy.attention })
  await make(input, out('reviewers', `${id}.webp`), { width: 176, height: 176, fit: 'cover', position: sharp.strategy.attention })
}
console.log(`Pictures: ${made} new sizes made from uploads`)
