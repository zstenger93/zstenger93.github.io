# Zsolt — Life in branches

A Vue 3 portfolio built around a personal Git graph, using Onyx's dark design system, native SVG, and locally bundled Manrope and JetBrains Mono fonts.

## Development

```sh
npm ci
npm run dev
npm run lint
npm run validate:content
npm run build
npm run preview
```

The development server binds to `127.0.0.1`. To access it from a phone on the same local network, run `npm run dev -- --host 0.0.0.0` and open the laptop's local IP address with port `5173`. Once dependencies are installed, local development does not require an internet connection.

Available checks:

```sh
npm test
npm run test:browser
```

Browser checks use Playwright with the locally installed Google Chrome and start a local Vite server when needed. Build output goes to `dist/`; it is generated and ignored by Git.

## GitHub Pages deployment

The existing live destination is `https://zstenger93.github.io/portfolio_website/`, published from the `gh-pages` branch. Builds run on your laptop. GitHub handles the final Pages deployment; no custom Actions build workflow is needed.

To preview the production build at the project URL prefix:

```sh
npm run build:pages
npm run test:pages
```

To publish, commit your source changes and push them, then deploy:

```sh
git push origin master
npm run deploy
```

The deploy script builds the site, updates an isolated temporary worktree of `gh-pages`, and pushes a normal commit. It never force-pushes or switches the source checkout. The previous website stays in branch history. Any existing `CNAME` is preserved, and a custom domain selects a root-level build. Otherwise it builds for `/portfolio_website/`. The `.nojekyll` marker tells Pages to serve the prebuilt files directly.

Public images and responsive candidates follow the build prefix, while source photo paths remain independent of hosting. The deployment smoke tests can also check the live site:

```sh
PORTFOLIO_TEST_URL=https://zstenger93.github.io/portfolio_website/ npm run test:pages
```

## Repository structure

| Path | Purpose |
| --- | --- |
| `src/main.js` | Vue and Onyx entry point |
| `src/App.vue` | Page composition, viewport coordination, and interaction handlers |
| `src/index.css` | Ordered stylesheet entry point |
| `src/styles/` | Theme, graph, intro, layout, motion, and label styles |
| `src/components/` | Commit cards, About, terminal, compact history, title effect, and technology badges |
| `src/timeline/` | Biography, photos, project stories, graph topology, layout, and terminal commands |
| `public/images/` | Responsive image variants used by the site |
| `public/favicon.svg` | Branch-mark favicon |
| `artwork/` | Full-size source artwork retained for future exports; excluded from the site build |
| `scripts/` | Media preparation and content validation |
| `tests/` | Unit and browser checks |

The former React application, Tailwind configuration, icon collections, and 3D scenes have been removed. Their original source and the previous portfolio text remain available in Git history. Migrated descriptions are maintained in `src/timeline/stories.js`.

## Editing content

- `src/timeline/biography.js`: commit titles, dates, summaries, links, and individual or branch comments.
- `src/timeline/positions.js`: horizontal positions for every biography and travel commit. Coordinates give busy chapters more room; they do not represent a linear time scale. The high-school fork endpoint follows the `high-school` position, so small left/right edits keep its first commit on the rail.
- `src/timeline/graph.js`: branch definitions, year markers, merge connections, dimensions, and SVG path helpers.
- `src/timeline/data.js`: combines content and positions and exposes the public timeline API.
- `src/timeline/travel.js`: travel text and dates. Quiet commits remain selectable even when their graph labels are hidden.
- `src/timeline/stories.js`: longer project and experience sections inside commit cards.
- `src/timeline/places.js`: card locations. Use a documented place name; only add map coordinates for a verified venue. Thun’s expandable map lives inside the bottom Location section. City and regional reference coordinates are in `src/maps/places.js` and displayed at lower coordinate precision; exact venue coordinates take precedence. Clicking the place expands its map, with a Google Maps link below.
- `src/timeline/races.js`: athlete event formats and distances. Every athlete card shows Event, Distance (or Swim / bike / run), and Location.
- `src/timeline/photos.js`: image sources, responsive variants, dimensions, alt text, and captions. An ordered array creates a manual gallery; a single object displays one photo.
- `src/timeline/technologies.js`: explicit project stacks (`projectStacks`), spoken languages, curated About technologies, and project technologies. Reorder `aboutTechnologyOrder` arrays to arrange the About badges, move names between arrays to change their group, or reorder the object keys to arrange groups. The About list displays exactly the configured names, independently of project stacks; project-card badges continue to follow the project descriptions.
- `src/components/AboutCommit.vue`: biography, portrait, and About presentation.

Use `\n\n` inside a commit summary to separate paragraphs at changes of thought. Full cards render them as spaced paragraphs; hover previews remain a concise single teaser. Keep short descriptions together and preserve bullet-list structure.

Keep commit IDs stable: share links use `?commit=<id>`, preserve browser Back/Forward navigation, and open the selected commit without replaying the introduction. Existing legacy ID aliases are handled by `src/timeline/links.js`.

The 2023 hackathon season has separate Porsche, Audi, and Leanspace commits. Audi retains its presentation and logistics photos; Leanspace has the team photo. The old `?commit=hackathons` link opens Porsche. Disenginerate branches upward from `software-developer` in December 2024 and joins the current life HEAD; future engine milestones can be added to that branch.

Personally written descriptions should be preserved when importing older material. New facts should come from supplied biography or project details; year-only dates should not imply a month or completion status.

The short `cnc` branch records training from September 2016 to an unspecified point in 2017. Its `git stash` endpoint represents leaving the course, not completing a qualification.

## Images

Photos use responsive AVIF and WebP variants, generally at 480, 960, and up to 1440 pixels wide. Smaller originals are never enlarged. Preserve framing and orientation, provide accurate dimensions and descriptive alt text, and keep captions concise.

Only an opened commit requests its image. A gallery loads the selected photo and resets to its first image when switching commits. The card keeps a stable gallery area and provides keyboard-accessible previous/next controls. All photo backgrounds are transparent so letterboxing blends into the card.

The current About portrait is `public/images/about/heartbeat-glitch-warm-*.webp`. It preserves the original photographed face and orange accessories, with a local upper-face color correction and mint dissolve around the outline. Superseded portrait exports are available in Git history.

Two source artwork files are retained outside `public/`:

- `artwork/nature-resort-night-sky.png`: the selected edited night sky, retaining its original provenance metadata.
- `artwork/inlaid-cabinet.png`: the softer cabinet cutout with a transparent background.

These masters are not imported by the application or copied into `dist/`. Original personal photos remain outside the repository. The numbered Japan, education, hackathon, and travel photographs have only been resized and converted.

To regenerate the three race photo sets, install `cwebp`, `avifenc`, and macOS `sips`, then run:

```sh
node scripts/prepare-race-photos.mjs /path/to/originals
```

The script expects `763740853.JPG`, `profpic.jpg`, and `hbf.jpeg`. It preserves other commit-photo entries. WebP uses quality 92 with high-quality chroma resampling; AVIF uses quality 80, 10-bit color, and 4:4:4 sampling. Normalize camera orientation before dropping orientation metadata. Some HEIC and newer JPEG sources require the native macOS decoder.

## Interaction and animation

The terminal backdrop morphs native SVG wood grain into circuit traces and mint branches using `src/timeline/introBackdrop.js` and the existing intro clock. The terminal and graph reveals overlap by 1.2 seconds with no black pause; sampled timeline geometry supplies the final shapes. It adds no media downloads. Strava is linked from About.

Unknown page URLs use the standalone `404.html` / `src/components/DetachedHead.vue` entry. Vite development and preview return HTTP 404; static hosting should serve the generated `dist/404.html` as its custom error document. The return link follows the configured Vite base path.

The first visit in a browser tab plays a terminal `git push`, followed by a chronological graph reveal and traced dividers with staggered controls. Replay and skip are available; reduced-motion preferences immediately show the completed page.

Desktop defaults to the horizontal graph. Phones default to a compact vertical Git history with collapsible years and can switch to Graph. Both views share filters, commit data, selection, and ancestry. Desktop filters branches through the clickable legend; clicking the selected branch again shows all branches. The legend wraps so every branch stays visible. Phones use the branch and year dropdowns without a duplicate legend. The draggable overview navigates the horizontal graph while native scrolling and keyboard navigation remain available. Earlier/later buttons and the desktop year dropdown have been removed.

A single living heartbeat follows the graph, splits at forks, and rejoins at merges. Hover previews show the opening sentence, shortened at a word boundary when needed, with an ellipsis when more follows. They offer one Open commit action; clicking the timeline commit also opens it. Full descriptions, technologies and comments live in the opened card. Selecting a commit traces its ancestors. Branch reactions include shutter, toolpath, compilation, and ECG effects. The title briefly resolves a merge conflict on hover, focus, or tap, with a 16-second cooldown. Motion respects reduced-motion preferences.

Open the life terminal with `>_` or Ctrl/Cmd+K. It supports browser-local commands, history, completion, and clickable log entries. Commands are allowlisted simulations: they do not execute system commands or access GitHub. Start with `help` or `man life`.

Graph captions are measured after fonts load and placed around real curves and neighboring nodes by `src/timeline/layout.js`. Displaced captions receive dotted leaders. Mobile commit cards use nearly the full viewport, leaving a small area above for dismissal. A tap or click outside closes the commit card and consumes that click; dragging outside and interacting inside keep it open. Timeline commit buttons, branch filtering and main navigation remain directly usable while a card is open. About and commit cards restore focus on dismissal without forcing a rectangle on the launching control; Tab and arrow-key navigation enable focus indicators again.

## Preparing media

Use `node scripts/prepare-media.mjs /path/to/manifest.json` to add or refresh photos, screenshots, or a PDF certificate. It requires `cwebp`, `dwebp`, `avifenc`, and macOS `sips`; PDF rendering also uses Swift and PDFKit. Keep originals and the input manifest outside the repository. Paths are relative to the manifest's `sourceDir` (itself relative to the manifest).

```json
{
  "sourceDir": "./originals",
  "photos": [
    {
      "id": "ironman-thun",
      "file": "certificate.pdf",
      "page": 1,
      "folder": "races",
      "name": "thun-certificate",
      "alt": "Official Ironman Switzerland Thun finisher certificate.",
      "caption": "Ironman Thun · Finisher certificate"
    }
  ]
}
```

Reuse an image's existing `name` and `folder` to refresh it in place. A new name appends an image to that commit's gallery. Refreshing a race photo preserves its certificate and gallery order. Images retain their framing, are never enlarged, have metadata stripped, and are exported as responsive WebP and AVIF within the transfer budgets. The photos manifest is replaced only after every requested conversion succeeds. The older `prepare-race-photos.mjs` command remains a compatibility entry point for the original three race photos.

`npm run validate:content` checks duplicate IDs, missing branches and positions, merge targets, orphaned stories/photos, responsive image metadata, and referenced image files. Production builds run it automatically.

## Runtime structure

`App.vue` coordinates the page and viewport. `TimelineGraph.vue` renders the horizontal rails, commits, labels and effects; `TimelineOverview.vue` owns the overview pointer interaction and emits pan/zoom actions. `CompactLog.vue` projects the same history vertically. `IntroTerminal.vue` renders the intro dialog, while `useIntro.js` owns its playback clock and cleanup. `useCommitSelection.js` owns selected/hovered commits and browser history; `useHeartbeat.js` owns the shared network clock and ancestry traces.

Styles remain global so the extracted components retain the same appearance. `src/index.css` imports the smaller stylesheets in their original cascade order; keep that order when editing responsive overrides.

The Thun card demonstrates optional `location` metadata (`label`, `venue`, `latitude`, `longitude`, and `zoom`) in `biography.js`. `CommitLocation.vue` expands a read-only 210px map only on request, uses the branch colour for its pin, and offers a Google Maps link. Visible tiles are loaded directly from OpenStreetMap with attribution and standard browser caching; the rest of the portfolio does not depend on map availability. Tile source and Mercator placement live in `src/maps/coordinates.js`. Venue coordinates mark the race area, not an asserted exact finish-line position.


## Race route previews

Every athlete card except the Hockenheim event expands its distance row into an animated course and synchronised elevation profile. Triathlons offer All/Swim/Bike/Run controls; single-leg races have one run trace. Replay redraws once, and reduced motion reveals the completed route immediately. Opening a location or course scrolls only the card’s reading area to reveal it where space permits. Route fitting uses fractional zoom with native OpenStreetMap tiles for tight framing.

Each `public/routes/*.json` snapshot loads only when opened. Tiles keep OpenStreetMap attribution; course geometry and elevation still work when tiles fail. Heartbeat repeats the organizer’s loop 19 times, with the distance axis scaled to the supplied 117 km. The map marker tracks each lap while the elevation profile reveals the full sequence. Repeated-lap previews allow 800 ms per lap and show a lap counter. The latest published Erkner and full Trollinger courses are 2026 versions and are labelled accordingly. Third-party Budapest, Rome and ebm-papst sources are labelled “Course source” rather than “Official course”.

`scripts/race-routes.json` records source links, checked dates, input filenames, distances and any repeated laps. Thun and Heartbeat also define personal `annotations` with stable IDs, a leg (`swim`, `bike` or `run`), kilometres within that leg, and caption text. Heartbeat’s notes use the full 117 km distance; an optional `lap` identifies later-lap moments in their captions. Captions appear for three seconds when the drawing reaches them; numbered map/profile markers remain available to reopen them. Leg filtering and Replay reset the captions. Reduced motion shows the markers immediately without automatic popups. Source GPX downloads stay outside the repository. JSON source files contain ordered `[latitude, longitude, elevation]` points converted from the organizers’ shared Komoot/Strava routes. The ebm-papst half uses the public course polyline with elevations interpolated from its published distance/elevation samples. The organizer’s Kraichgau run track is one lap; preparation repeats it twice for the documented two-lap race.

To regenerate snapshots after reviewing source updates:

```sh
node scripts/prepare-routes.mjs /path/to/downloads
```

The preparation helper preserves route bends and elevation changes while reducing point count. `src/maps/routes.js` reveals map and profile geometry using the same distance fraction. Chart distances use advertised leg distances; elevations come from source samples. The Thun-only compatibility command remains available:

```sh
node scripts/prepare-thun-route.mjs /path/to/GPX YYYY-MM-DD
```

The terminal command `three-body-problem` starts Disenginerate and PainCave as a balanced two-body orbit. Add MapIT as the third project to disturb it. Drag or use arrow keys on a focused project, pause/resume, or reset. `projectGravity.js` uses velocity Verlet integration with small time steps and softened Newtonian gravity. There are no boundary forces; the camera fits the bodies and recent trails. It starts paused with reduced motion, and stops its animation while the terminal is closed. It is discoverable through `cat .gitignore`.

Desktop graph height follows the available viewport at every horizontal zoom level. Lower branches use vacant earlier lanes, and short screens receive more horizontal spacing for readable captions. Branch labels grow from 11px to 13px with the available desktop width and wrap rather than shrink below 11px. The exploration hint has been removed.

`git log --oneline` renders one clickable hash-and-subject row per event. Its stable seven-character identifiers come from story IDs, not repository commit SHAs. `git log --all --oneline` combines compact output with all-branch scope. Explicit newlines in commit labels are preserved at all sizes; Japan and the workshop pause have preferred caption placements.

The building-carpenter branch joins `pal-csaba` on cabinetmaker in 2018, carrying the earlier trade into the furniture-making work. Its separate Break endpoint has been removed; old `?commit=buildingcarpentry-end` links resolve to `pal-csaba`.
