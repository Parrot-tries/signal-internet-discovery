# SIGNAL

**The Internet Is Bigger Than You Think.**

[![React](https://img.shields.io/badge/React-19-080908?style=flat-square&logo=react&logoColor=c8ff3d)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-080908?style=flat-square&logo=vite&logoColor=c8ff3d)](https://vite.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-080908?style=flat-square&logo=typescript&logoColor=c8ff3d)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-080908?style=flat-square&logo=tailwindcss&logoColor=c8ff3d)](https://tailwindcss.com)
[![CI](https://github.com/Parrot-tries/signal-internet-discovery/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Parrot-tries/signal-internet-discovery/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/Parrot-tries/signal-internet-discovery/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/Parrot-tries/signal-internet-discovery/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-c8ff3d?style=flat-square)](LICENSE)

[Live site](https://parrot-tries.github.io/signal-internet-discovery/) · [Portfolio case study](https://parrot-tries.github.io/#project-signal) · [Quick start](#getting-started) · [Contents](#contents)

**SIGNAL is a curated digital archive for discovering forgotten websites, independent projects, open-source tools and hidden corners of the internet.** It feels like an independent technology magazine: dark editorial layout, serif display typography, hand-picked entries and no algorithmic feed.

> **Live:** <https://parrot-tries.github.io/signal-internet-discovery/> · **Portfolio case study:** <https://parrot-tries.github.io/#project-signal>
>
> Hosted on GitHub Pages and published by the `Deploy to GitHub Pages` workflow on every push to `main`. `vercel.json` is kept for an optional Vercel deploy (see [Deploying to Vercel](#deploying-to-vercel-optional)).

![SIGNAL homepage on desktop](screenshots/desktop-home.png)

## Screenshots

| Discovery explorer | Discovery detail |
| --- | --- |
| ![SIGNAL explorer](screenshots/discovery-explorer.png) | ![Radio Garden detail page](screenshots/discovery-detail.png) |

| Featured section | Submit a discovery | Saved collection |
| --- | --- | --- |
| ![SIGNAL featured section](screenshots/desktop-featured.png) | ![SIGNAL submit form](screenshots/submit-discovery.png) | ![SIGNAL saved collection](screenshots/saved-collection.png) |

| Mobile home | Mobile explorer | Mobile menu |
| --- | --- | --- |
| <img src="screenshots/mobile-home.png" width="240" alt="SIGNAL mobile home" /> | <img src="screenshots/mobile-explorer.png" width="240" alt="SIGNAL mobile explorer" /> | <img src="screenshots/mobile-menu.png" width="240" alt="SIGNAL mobile navigation" /> |

All screenshots are produced from the running app with `npm run screenshots`; the remaining captures (empty states, mobile detail) live in [`screenshots/`](screenshots).

## Contents

- [Getting started](#getting-started) · [Features](#features) · [The archive](#the-archive) · [Tech stack](#tech-stack) · [Design tokens](#design-tokens) · [Project structure](#project-structure)
- [Architecture decisions](#architecture-decisions) · [Deployment](#deployment) · [Known limitations](#known-limitations) · [Future improvements](#future-improvements) · [License and credits](#license-and-credits)

## Getting started

Requirements: **Node.js 20.19+** and npm. Chrome or Edge is needed only for `npm run qa` and `npm run screenshots`; set `CHROME_PATH` if the browser is not found automatically.

```bash
# 1. Install
npm install

# 2. Start the development server
npm run dev          # http://127.0.0.1:5173

# 3. Production build + type check
npm run build        # tsc --noEmit && vite build -> dist/

# 4. Preview the production build
npm run preview      # http://127.0.0.1:4173
```

### Verify it yourself

```bash
# With the dev server running on port 5173 (or set SIGNAL_URL)
npm run qa             # 29 browser checks: routes, search, filters, saving, submit, responsive, runtime errors
npm run screenshots    # regenerates screenshots/*.png and public/og.png
```

Both scripts default to `http://127.0.0.1:5173`. To test another server, for example the production preview:

```bash
# Git Bash / macOS / Linux
SIGNAL_URL=http://127.0.0.1:4173 npm run qa
SIGNAL_URL=http://127.0.0.1:4173 npm run screenshots

# PowerShell
$env:SIGNAL_URL="http://127.0.0.1:4173"; npm run qa
```

## Features

- **Editorial home page** with a large typographic hero, instant search, featured signals, latest additions, six territories and a classification-filtered curated grid.
- **Explorer** with live title, description and tag search, category and classification filters, newest / A–Z sorting, active-filter clearing, result counts and a useful empty state. Filter state lives in the URL, so views can be shared and reloaded.
- **Detail pages** for every entry: description, editorial note, classification, category, tags, archive number, save toggle, safe external link and nearby signals.
- **Personal collection** saved to LocalStorage, with reload persistence, removal, a polished empty state and cross-tab sync.
- **Submit a discovery** with accessible client-side validation: required fields, text limits, tag limits, URL normalisation (`https://` is added when omitted), public-domain checks, dangerous-scheme rejection and duplicate-URL detection.
- **Local-first submissions** stored in LocalStorage. They appear instantly in the explorer, search, home and saved collection, and are clearly labelled as local-only. There is no fake community backend.
- **Designed motion** with Framer Motion: page transitions, staggered reveals, card hover states, filter layout animation and bookmark feedback. `prefers-reduced-motion` is respected globally and through `MotionConfig`.
- **Responsive and accessible**: tested from 360 px to 1440 px with no horizontal overflow, semantic landmarks, skip link, labelled controls, visible focus rings, `aria-pressed` filters and keyboard shortcuts (`/` to search, `Escape` to clear).
- **Self-contained visuals**: logos, favicon, social card and per-entry generative artwork. No third-party images and no broken-image fallbacks needed.

## The archive

The seed archive contains **24 real websites** across six territories (Archives, Developer Tools, Creative Coding, Design, Maps & Place, Internet Culture) and five classifications:

| Classification | Meaning | Colour |
| --- | --- | --- |
| **Lost** | Forgotten gems and old websites that still deserve a visit | Amber |
| **Useful** | Tools and websites worth keeping within reach | Lime |
| **Experimental** | Creative and unusual digital experiences | Violet |
| **Open Source** | Projects and developer resources built in the open | Sky |
| **Hidden** | Underrated corners that deserve more attention | Rose |

### All 24 entries

| Territory | Site | Classification | Tagline |
| --- | --- | --- | --- |
| Archives | [Internet Archive](https://archive.org) | Lost | A library that outlives the web. |
| Archives | [The Public Domain Review](https://publicdomainreview.org) | Hidden | Old ideas, still wide awake. |
| Archives | [Project Gutenberg](https://www.gutenberg.org) | Lost | The library that predates the browser. |
| Archives | [NYPL Digital Collections](https://digitalcollections.nypl.org) | Lost | A city's memory, digitized. |
| Developer Tools | [GitHub](https://github.com) | Open Source | Where open source ships. |
| Developer Tools | [Godot Engine](https://godotengine.org) | Open Source | A game engine with nothing to hide. |
| Developer Tools | [Excalidraw](https://excalidraw.com) | Useful | A whiteboard that loads before your idea fades. |
| Developer Tools | [Photopea](https://www.photopea.com) | Useful | A full image editor, hiding in a tab. |
| Creative Coding | [Three.js](https://threejs.org) | Open Source | The web, in three dimensions. |
| Creative Coding | [JSFiddle](https://jsfiddle.net) | Useful | A workbench for small web ideas. |
| Creative Coding | [100,000 Stars](https://stars.chromeexperiments.com) | Experimental | A map of our galactic neighborhood. |
| Creative Coding | [Observable](https://observablehq.com) | Useful | Notebooks that think in data. |
| Design | [Are.na](https://www.are.na) | Hidden | Collect slowly. Think in public. |
| Design | [Brutalist Websites](https://brutalistwebsites.com) | Experimental | When websites stopped pretending. |
| Design | [Fontshare](https://www.fontshare.com) | Useful | Quality type, free to use. |
| Design | [Coolors](https://coolors.co) | Useful | Palettes at the speed of a spacebar. |
| Maps & Place | [OpenStreetMap](https://www.openstreetmap.org) | Open Source | A map of the world, made by the world. |
| Maps & Place | [Radio Garden](https://radio.garden) | Experimental | Spin the globe. Hear somewhere else. |
| Maps & Place | [Windy](https://www.windy.com) | Useful | Weather as a moving picture. |
| Maps & Place | [David Rumsey Map Collection](https://www.davidrumsey.com) | Hidden | Centuries of place, in high resolution. |
| Internet Culture | [Neocities](https://neocities.org) | Hidden | The personal web is still alive. |
| Internet Culture | [The Useless Web](https://theuselessweb.com) | Experimental | One button. No practical purpose. |
| Internet Culture | [Marginalia Search](https://marginalia-search.com) | Hidden | A search engine for the weird web. |
| Internet Culture | [Every Noise at Once](https://everynoise.com) | Experimental | A map of music you have never named. |

Every seed URL was checked before release. Descriptions are original editorial notes, not copied site copy. `addedAt` records when an entry joined SIGNAL, not when the website was founded.

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 19, TypeScript (strict), Vite 8 |
| Styling | Tailwind CSS 4 theme tokens plus a small hand-written component layer |
| Routing | React Router 7 (client-side SPA) |
| Motion | Framer Motion 15 |
| Icons | Lucide React |
| Fonts | Space Grotesk, Instrument Serif, IBM Plex Mono via Fontsource (self-hosted) |
| Persistence | Browser LocalStorage |
| Quality | Node-based browser QA with `playwright-core` against system Chrome or Edge |
| Deployment | GitHub Pages via `.github/workflows/deploy.yml`; `vercel.json` kept for an optional Vercel deploy |

## Design tokens

Defined once in `src/styles/index.css` as a Tailwind CSS 4 `@theme` block:

| Token | Value | Role |
| --- | --- | --- |
| `--color-bg` | `#080908` | Page background |
| `--color-surface` / `--color-raised` / `--color-panel` | `#0c0e0c`, `#121512`, `#101310` | Cards, elevated panels and inputs |
| `--color-ink` | `#f1efe6` | Primary text |
| `--color-muted` / `--color-faint` | `#989e93`, `#6d746a` | Secondary text and metadata |
| `--color-line` / `--color-line-strong` | `#222622`, `#383e36` | Hairlines and active borders |
| `--color-lime` | `#c8ff3d` | Accent, focus and primary actions |
| `--color-lime-soft` / `--color-lime-ink` | `#dcff7a`, `#0b0e05` | Hover accent and text on lime |

Type: **Space Grotesk** for UI and body, **Instrument Serif** for display headlines, **IBM Plex Mono** for labels, numbers and archive codes. All three are self-hosted through Fontsource.

## Project structure

```text
signal-internet-discovery/
├── .github/workflows/
│   ├── ci.yml               build and browser QA on every push and pull request
│   └── deploy.yml           build and deploy to GitHub Pages on pushes to main
├── public/                  favicon.svg, logo.svg, generated og.png, robots.txt
├── screenshots/             real desktop and mobile captures
├── scripts/
│   ├── browser.mjs          browser lookup, count and overflow helpers
│   ├── qa.mjs               end-to-end checks against a running server
│   ├── capture-screenshots.mjs
│   └── og-card.html         source for public/og.png
├── src/
│   ├── components/
│   │   ├── discovery/       cards, spotlight, grid, generative art, badges, filters, save button
│   │   ├── forms/           SubmitForm with validation UX and confirmation state
│   │   ├── layout/          Header, Footer, ScrollToTop
│   │   └── ui/              Logo, PageTransition, Reveal, SectionHeading, EmptyState
│   ├── data/                discoveries.ts (24 seeds), taxonomy.ts
│   ├── hooks/               useLibrary.tsx (LocalStorage context), useDocumentTitle.ts
│   ├── lib/                 validation.ts, search.ts, format.ts
│   ├── pages/               Home, Explore, DiscoveryDetail, Saved, Submit, NotFound
│   ├── styles/index.css     design tokens, base rules and component classes
│   ├── types/index.ts       shared TypeScript interfaces and unions
│   ├── App.tsx              routes, providers, animated route transitions
│   └── main.tsx             entry point and font imports
├── index.html               meta tags, Open Graph and Twitter card tags
├── vercel.json              framework, build, output and SPA rewrite
└── LICENSE                  MIT
```

## Architecture decisions

- **Data is separate from UI.** `src/data/discoveries.ts` holds immutable seed content; components receive typed `Discovery` objects. Search, filtering, sorting, formatting and validation are pure functions in `src/lib`.
- **Local-first state in one place.** `LibraryProvider` owns saved IDs and local submissions, validates anything read from LocalStorage, repairs malformed data on load, and syncs across tabs via the `storage` event.
- **The URL is the explorer state.** Category, classification, sort and query are read from `useSearchParams`. The search input keeps its own immediate value and writes to the URL after a 160 ms pause, so fast typing never loses characters.
- **Procedural artwork instead of stock images.** `DiscoveryArt` draws each entry's visual from a hash of its ID with the classification colour. It renders identically everywhere, adds no network requests and never breaks.
- **A real design system.** Colour, type, spacing, borders and motion conventions are defined once. Tailwind supplies layout utilities; repeated primitives (buttons, pills, fields, badges, cards, artwork) are small, named classes and components.
- **Safe by default.** External links use `target="_blank"` with `rel="noopener noreferrer"`. Stored submissions are schema-checked. URLs must be public `http(s)` addresses. React escapes all user text.
- **No backend needed for the MVP.** The app is a static SPA. Saves and submissions intentionally stay on the device and the interface says so in the form, confirmation, detail page and footer.

### LocalStorage keys

| Key | Contents |
| --- | --- |
| `signal.saved.v1` | JSON array of saved discovery IDs, newest first |
| `signal.submissions.v1` | JSON array of locally created `Discovery` objects |

If either value is missing, malformed, the wrong shape or contains unsafe links, it is ignored and rewritten as a clean array on the next load.

## Deployment

### Current live deployment (GitHub Pages)

The site is published with GitHub Pages at <https://parrot-tries.github.io/signal-internet-discovery/>. The repository is <https://github.com/Parrot-tries/signal-internet-discovery>.

GitHub Pages serves project sites from a subpath (`/signal-internet-discovery/`). Three things make that work:

- `vite.config.ts` uses the base `/signal-internet-discovery/` when Vite runs in `pages` mode. Local dev, preview and CI keep the root base `/`.
- `src/App.tsx` passes `import.meta.env.BASE_URL` as the React Router `basename`, so navigation and deep links keep the subpath.
- The deploy workflow copies `dist/index.html` to `dist/404.html` and adds `.nojekyll`. GitHub Pages returns `404.html` for unknown paths, so deep links such as `/explore` and `/discoveries/radio-garden` load the app on refresh or direct visit.

Social image tags in `index.html` use the absolute Pages URL. If the site moves to another domain, update those tags, rebuild and redeploy.

### How the GitHub Pages deploy works

- `.github/workflows/deploy.yml` runs on every push to `main` and on manual `workflow_dispatch`.
- It installs dependencies, runs `npm run build -- --mode pages` (type check plus Vite build), adds the SPA fallback, uploads `dist/` with `actions/upload-pages-artifact` and deploys with `actions/deploy-pages`.
- The repository setting must be **Settings → Pages → Build and deployment → Source: GitHub Actions**. It is already enabled for this repository.
- A failed deploy leaves the previous Pages release online. Open the **Actions** tab to see the run log.

To run the browser QA suite against the live Pages site:

```bash
SIGNAL_URL=https://parrot-tries.github.io/signal-internet-discovery npm run qa
```

### Deploying to Vercel (optional)

`vercel.json` is already configured for Vite: build `npm run build`, output `dist`, install `npm install`, and a catch-all rewrite to `index.html` so direct URLs such as `/explore` and `/discoveries/radio-garden` work. Vercel serves the site from the domain root, so no `pages` mode is needed.

**Option A — connect GitHub**

1. In Vercel, choose **Add New → Project**, import `Parrot-tries/signal-internet-discovery` and keep the detected Vite settings. Deploy.

**Option B — Vercel CLI**

```bash
npx vercel login
npx vercel --prod
```

In both cases, after the first deploy, replace the "Live demo" URL at the top of this README and the `og:image`, `og:url` and `twitter:image` values in `index.html` with the new domain, then rebuild.

### Working with the GitHub repository

The remote is already set:

```bash
git remote -v                                   # origin -> https://github.com/Parrot-tries/signal-internet-discovery.git
git add -A && git commit -m "your message"
git push                                        # runs CI and the Pages deploy on GitHub
```

No secrets or environment variables are required.

## Known limitations

- **Local-only by design.** Saves and submissions exist only in the current browser and are not shared, synced or moderated. Clearing site data removes them.
- **The seed archive ships in source.** Adding or editing curated entries means changing `src/data/discoveries.ts` and redeploying.
- **Illustration is procedural, not photographic.** Entries do not show screenshots of the external sites; this avoids broken images, hotlinking and copyright questions.
- **External sites can change.** SIGNAL links out and does not monitor uptime or content. All 24 URLs returned HTTP 200 at release.
- **CI and deploy run on GitHub.** `.github/workflows/ci.yml` runs the type check, production build and full browser QA suite on every push and pull request, using the Chrome preinstalled on the runner. `.github/workflows/deploy.yml` publishes `main` to GitHub Pages. The Vercel build, if used, runs only the type check and production build.
- **Open Graph image uses the current production URL.** Update `og:image`, `og:url` and `twitter:image` in `index.html` if the site moves to another domain.

## Future improvements

- A small backend and accounts for a genuinely shared, moderated archive with real community submissions.
- Direct URL import with automatic title, description and preview-image fetching.
- Saved collections as shareable public lists.
- Per-entry generated OG images and richer related-signal recommendations.
- Optional PWA installation and offline reading.

## License and credits

Released under the [MIT License](LICENSE).

Fonts are self-hosted through Fontsource: **Space Grotesk** (Florian Karsten), **Instrument Serif** (Instrument) and **IBM Plex Mono** (IBM), under the SIL Open Font License 1.1. All logos, artwork and screenshots are original to this project.
