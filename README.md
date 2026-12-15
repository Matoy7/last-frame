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
- **Space** is a 4px scale: 4, 8, 12, 16, 24, 32, 48, 64.
- **Page frame** is 1184px wide with fluid margins (20px on phones, 128px a side at 1440). Four equal review columns, three topic columns.
- **Rhythm**: 40px between homepage sections on desktop, 64px before the footer.
- **Images**: review stills 2:3, thumbnails 4:3. Corners 16px on cards, 8px on thumbnails.

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`, which builds, deploys to GitHub Pages and checks that the site answers.
The repository needs **Settings → Pages → Source: GitHub Actions**. The base path is taken from the Pages settings, so a custom domain needs no code change.
