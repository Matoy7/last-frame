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

Articles, ratings and reviewers are sample content. Edit them in `src/content`.

## Design system

Components never set their own sizes; they use the tokens.

- **Type** is named by role: page, article, section, feature, topic, item, prose, ui, meta. Nothing is smaller than 14px, and text stops growing at 1440px.
- **Space** is an 8-point grid (`--space-N` = N x 8px, plus one 4px half step). It grows outwards: 8 between lines, 16-24 between groups, 24 inside cards, 32 between cards, 64 between sections.
- **Page frame** is 1184px wide with fluid margins (20px on phones, 128px a side at 1440). Four equal review columns, three topic columns.
- **Phones** (under 640px) have their own homepage: a compact header without the large masthead, the lead reviews one at a time (`FeaturedCarousel`, changes every 6 seconds), the new reviews as open rows (`LatestReviews`), then the feature and the remaining topic cards. `usePhone` switches between this and the review row of larger screens (`ReviewRail`). Phones use space instead of divider lines.
- **Images**: review stills 2:3, thumbnails 4:3. Corners 16px on cards, 8px on thumbnails.
- **Motion**: pictures push in slowly (1.2s), review cards lift 8px (0.5s), topic cards stay still and only the row under the pointer reacts. Only for devices with a pointer, and off when the visitor prefers reduced motion.

## Articles

Every article uses one template, `src/pages/ArticlePage.tsx`. To add one, add an entry to `src/content/articles.ts`. The film or event name goes in `lines` and the line under it in `subtitle`: they are set in different type, so the copy never joins them with a dash.

- `body` is a list: a plain string is a paragraph (links are written `[text](/path)`), and `{ type: 'heading' | 'quote' | 'image' }` blocks cover the rest. An image as the last block closes the article.
- The hero is the article's `wide` picture, else its `still` (aim it with `focus`), else a cinema photo for its section. Article pictures are shown in black and white by CSS.
- New landscape pictures go in `src/assets/features` as `name-720.webp` and `name-1440.webp`.
- Comments are samples from `src/content/comments.ts`. New comments and likes are kept in the visitor's browser only; a shared discussion needs a comments service.

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`, which builds, deploys to GitHub Pages and checks that the site answers.
The repository needs **Settings → Pages → Source: GitHub Actions**. The base path is taken from the Pages settings, so a custom domain only needs `origin` in `src/content/site.ts` updated, for link previews.
