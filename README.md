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
| `src/styles/tokens.css` | Colors, type, and `--u`, the design-pixel unit that scales the desktop layout |
| `src/assets/illustrations` | Masthead lettering and hand-drawn illustrations (SVG) |
| `src/assets/icons` | Functional icons (SVG) |
| `src/assets/stills`, `thumbs`, `reviewers` | Optimized WebP images |
| `src/content` | Articles, reviewers, navigation and homepage curation |
| `src/components`, `src/pages` | UI, each component with its own stylesheet |

Articles, ratings and reviewers are sample content. Edit them in `src/content`.

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`, which builds, deploys to GitHub Pages and checks that the site answers.
The repository needs **Settings → Pages → Source: GitHub Actions**. The base path is taken from the Pages settings, so a custom domain needs no code change.
