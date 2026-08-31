# tsong.me Astro site

The active website is contained in this directory.

## Commands

Run these from `site/`:

```sh
npm ci
npm run dev
npm run build
```

The production output is written to `dist/`.

## Content

- Homepage: `src/pages/index.astro`
- Blog routes: `src/pages/blog/`
- Blog source: `src/content/blog/`
- Shared layout: `src/layouts/Layout.astro`
- Global styles: `src/styles/global.css`

The GitHub Pages workflow in the repository root deploys `dist/` from `main`.
