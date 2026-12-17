# fihobiana.is-a.dev

Portfolio of Fihobiana Razafindraibe. One static page in French (`/`) and English (`/en/`).

## Stack

- [Astro](https://astro.build) 7, fully static output in `dist/`
- three.js for the hero prism only, loaded on the visitor's first interaction (or 6 s after load), never on software WebGL or data-saver
- Plain CSS (scroll-driven reveals where supported), Archivo variable + JetBrains Mono self-hosted via Fontsource

## Develop

```sh
npm ci
npm run dev       # http://localhost:4321
npm run build     # astro check + build to dist/
npm run preview   # serve dist/
```

## Content

Every piece of copy lives in `src/data/content.ts`, in French and English. Facts come only from the CV (`public/cv/`), the first version of the site and what Fihobiana confirmed directly.

## Deploy

Vercel reads `vercel.json` (framework `astro`, output `dist`), which overrides the dashboard's build settings. No environment variables are needed.
