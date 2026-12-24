# Zsolt Stenger — A life in branches

My portfolio, told as a Git history: every chapter of life is a branch, every milestone a commit.

**[zstenger93.github.io](https://zstenger93.github.io/)**

![A life in branches](public/social-preview.png)

## What is inside

- An interactive commit graph with zoom, filtering and an overview map, plus a compact log for phones
- A shareable link for every commit
- A small terminal (`Ctrl`/`Cmd` + `K`) that understands a few Git commands, and a few other things
- Animated race courses with elevation profiles, drawn from GPX data
- An offline contact card at [`/card/`](https://zstenger93.github.io/card/)
- A plain HTML version of the history for visitors without JavaScript

## Built with

Vue 3, Vite, hand-written CSS and SVG. No UI library. Tests run on the Node test runner and Playwright.

## Run it

```sh
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm test` | Unit tests |
| `npm run test:browser` | Browser tests (needs Google Chrome) |
| `npm run lint` | ESLint |
| `npm run build` | Validate the content, then build into `dist/` |
| `npm run preview` | Serve the built site |
| `npm run deploy` | Build and publish to GitHub Pages |

## Where things live

| Path | Contents |
| --- | --- |
| `src/timeline/biography.js` | The commits: dates, titles, text |
| `src/timeline/travel.js` | Travel commits |
| `src/timeline/stories.js` | Longer stories inside a commit |
| `src/timeline/positions.js` | Where each commit sits on the graph |
| `src/timeline/graph.js` | Branches and how they connect |
| `src/timeline/layout.js` | Label placement |
| `src/maps/` | Locations and race routes |
| `src/components/` | The interface |

To add an event, add the commit to `biography.js`, give it an `x` in `positions.js`, and run `npm run validate:content`.

Photos are converted with `node scripts/prepare-media.mjs manifest.json`. This needs macOS and `cwebp`.
