# הפריים האחרון · Last Frame

Independent Hebrew cinema magazine. React, TypeScript, Vite, plain CSS with design tokens, fully RTL.

```sh
npm install
npm run dev      # local development
npm run build    # type check, production build, one HTML file per route
npm run preview  # serve the production build
```

## Structure

| Path | What it holds |
| --- | --- |
| `src/styles/tokens.css` | The design system: colors, type roles, spacing scale, grid and shape |
| `src/assets/illustrations` | Masthead lettering and hand-drawn illustrations (SVG) |
| `src/assets/icons` | Functional icons (SVG) |
| `src/assets/stills`, `thumbs`, `reviewers` | Optimized WebP images |
| `src/content` | Articles, reviewers, navigation and homepage curation |
| `src/components`, `src/pages` | UI, each component with its own stylesheet |

Articles that are not marked `final` are sample content. Edit them in `src/content`.

## Design system

All values live in `src/styles/tokens.css` and are the same on phones and desktop. `npm run check:design`, part of the build, fails on any size, color or text style that is not from there. The live catalogue is at `/design-system`: it reads the tokens and shows the site's own components. It is not linked from the site and not indexed.

- **Color**: nine colors, one job each. All text and dark surfaces use `--color-ink`.
- **Type**: Heebo in three weights and eleven styles, set with `font: var(--type-…)`: display, headline, statement, heading, subheading, title, lead, prose, text, label, meta. Line heights are multiples of 8. Only display and headline are smaller below 1024px.
- **Space**: the rule of 8. `--space-N` = N x 8px, plus one 4px half step for lines that belong together.
- **Page frame** is 1184px wide. Four equal review columns, three topic columns.
- **Browser icon**: the masthead camera redrawn for small sizes. `design/favicon.svg` is the master, made in VectorCraft. 48px and up show every detail, 24px and 32px drop the `detail-*` shapes, and `public/icon-16.png` is drawn pixel by pixel.
- **Small cards** use `cardTitle` and `teaser` in the article files: two words plus a number, and four words or more. Film and event names stay as they are. Listing pages and search show `summary` instead of `teaser`: 100 to 150 characters on what the piece is about. No ratings, reading times or labels in any list. The build checks the lengths.
- **Listing pages** use `ListingItem`: the picture takes 42% of the item and is as tall as the text, 3:2 at least. Phones put it full width above the text. An article without a picture of its own names a cinema photograph in `photo`.
- **About page**: names and bios are in `content/reviewers.json`. Portraits are in `src/assets/portraits`.
- **Phones** (under 640px) have their own homepage: a compact header without the large masthead, the lead reviews one at a time (`FeaturedCarousel`, changes every 6 seconds), the new reviews, then the feature and the other topics, all in one layout (`TopicRows`). `usePhone` switches between this and the review row of larger screens (`ReviewRail`). Phones use space instead of divider lines.
- **Images**: 5:4 in rows. Corners are 16px on cards and pictures, 8px on fields.
- **Motion**: pictures push in slowly (1.2s), review cards lift 8px (0.5s), topic cards stay still and only the row under the pointer reacts. Only for devices with a pointer, and off when the visitor prefers reduced motion.

## Articles

Every article uses one template, `src/pages/ArticlePage.tsx`. Every article is one file in `content/articles/` (`slug.json`). `position` sets the order, `status` is `published` or `draft`, and an article dated in the future waits for its day. `scripts/collect-content.mjs` gathers the files into `src/content/data.json` before every build. The homepage choices are in `content/home.json`. The film or event name goes in `lines` and the line that describes it on the cards in `subtitle`. The article page itself shows only the title and the `deck`.

- `body` is a list: a plain string is a paragraph (links are written `[text](/path)`, bold `**text**`), and `{ type: 'heading' | 'quote' | 'image' }` blocks cover the rest. An image as the last block closes the article.
- The hero is the article's `wide` picture, else its `still` (aim it with `focus`), else a cinema photo for its section.
- New landscape pictures go in `src/assets/features` as `name-720.webp` and `name-1440.webp`.
- Reviews are the files with `"section": "reviews"`. `deck` is the subtitle, the closing quote is the highlighted sentence. A review without pictures shows empty areas; to fill them add `still` (portrait, `stills/name-564` and `-1128`) and `wide` (landscape, `features/name-720`, `-1440` and optionally `-2400`). Stars appear only on reviews, under the title, and only when the review file has `score`: the magazine's own rating from 0.5 to 5 in half steps, set by the editors from what the review says, with the label דירוג מערכתי לפי הביקורת (`src/components/ReviewRating.tsx`). It is not drawn from outside sites. A review without `score` shows no stars. `npm run build` checks the value. Finished articles are marked `final`. The rest are sample copy and say so.
- A `wide` picture of a review is captioned as a still of the film. Others need a caption and credit in `pictureNotes` (`src/content/images.ts`). An optional `name-2400.webp` keeps it sharp on large screens.
- Comments are samples from `src/content/comments.ts`. New comments and likes are kept in the visitor's browser only; a shared discussion needs a comments service. Real reviews never show sample comments.

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`, which builds, deploys to GitHub Pages and checks that the site answers.
The repository needs **Settings → Pages → Source: GitHub Actions**. The base path is taken from the Pages settings, and so is the address in link previews. `origin` in `src/content/site.ts` is used for local builds only.

## Dashboard (visitor statistics)

The admin has a **דשבורד** screen: new and unique visitors, page views, phone or desktop, where visitors come from, the most read articles and the latest comments.

- The site counts visits itself (`src/analytics.ts`): a random id in the visitor's browser, no cookies, no IP addresses. Open any page with `?notrack` once to leave your own browser out. Bots are not counted.
- Run `supabase/analytics.sql` once in the Supabase SQL Editor. The last result is the `ANALYTICS_TOKEN`: add it as a secret to the admin in Cloudflare and redeploy the admin. Only the admin's server sends it; the page views table cannot be read with the public key.

### Managing comments from the admin

The admin has a **תגובות** screen: every comment grouped by review, with a delete button (replies go with their comment). Run `supabase/comments-admin.sql` once in the Supabase SQL Editor (it uses the same `ANALYTICS_TOKEN`, no new token) and redeploy the admin.
