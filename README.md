# Zsolt — Life in branches

A Vue 3 portfolio built around a horizontal, interactive Git graph. Onyx supplies the dark design system and shared buttons; the graph is native SVG with accessible HTML commit buttons.

```sh
npm install
npm run dev
npm run build
npm test
npm run lint
```

The first visit in a browser tab plays a terminal introduction: a typed `git push origin life`, realistic successful-push output, a longer 5.9-second terminal hold, a brief dark handoff, the 6.4-second chronological graph reveal against the bare page, and a staggered 1.7-second entrance for the surrounding layout (14.25 seconds total). The terminal is an animation; it does not execute commands or contact GitHub. Replay and skip controls are available. Reduced-motion preferences show the completed graph immediately. Hover/focus previews a commit; clicking opens a persistent detail panel beside the graph. Phones use an independently scrolling bottom sheet. Escape or the close button returns focus to the selected commit. Branch filters, zoom, year jumps, horizontal scrolling, keyboard navigation, and the draggable overview explore the history. Detailed story pages are deliberately deferred; the reading panel currently uses supplied summaries, dates, and event facts.

Edit dates, branches, summaries, coordinates, and merge connections in `src/timeline/data.js`. The page fits the viewport; the graph scrolls internally in both directions, with a draggable two-axis overview. The scale compresses quiet years to give each chapter space. The building-carpentry branch ends in 2018; the cabinetmaker branch pauses during Japan and merges into the reopened workshop in September 2021. Workshop work pauses again in October 2022. Nagy és Társai is building carpentry; the other two employers and the workshop are cabinetmaking. Merge links represent narrative intersections, not employment periods. The workshop has separate 2010–February 2020 and September 2021–October 2022 segments. School, hospitality, and English teaching are finite branches; the seven main endurance races have graph labels, and six additional races appear as small unlabelled commits with full previews and terminal log entries. Athletics reuses the school lane after that chapter closes and sits above photography and life, matching the higher requested position. The overlap between the first two Japan jobs is intentional. Peace House starts in February 2020, per the corrected date.

`src/main.js` and `src/App.vue` are the active application. The original React components, assets, and biography constants are retained as reference material and are not included in the Vue build. The previous email contact component and its environment configuration remain untouched; the active page links to LinkedIn for contact.

Browser checks use Playwright with the locally installed Google Chrome:

```sh
npm run test:browser
```

The layout assembles with traced SVG borders and dividers, followed by staggered controls. A single chronological heartbeat splits at real forks, illuminates commits, and synchronises at merge nodes. Clicking a commit sends the pulse backwards through its actual parents; a static ancestry highlight remains afterward. The heartbeat can be paused and is omitted for reduced-motion preferences. Hover and focus trigger local shutter, toolpath, compilation, and ECG reactions. Merge nodes briefly mix their incoming colours; Japan displays a playful Japanese language-pack status. Commit previews include a small branch-specific programming joke.


Open the interactive life shell with the `>_` button or Ctrl/Cmd+K. It is a non-modal browser-only command palette: commands are parsed against a small allowlist and never execute system commands or access GitHub. Supported commands include `help`, `git branch`, `git checkout <branch>`, `git log [--oneline|--all]`, `git status`, `uptime`, `git blame`, and `clear`. Tab completes commands and branch names; Up/Down recalls history and preserves an unsent draft; Escape closes it. Logs contain clickable real events. The shell retains its transcript when closed and reopened. Hidden `git push --force` and `git reset --hard` commands return the agreed jokes.

`src/timeline/network.js` models the directed graph and ancestor traversal; `useHeartbeat.js` animates it with one shared clock, preserving inactive gaps. `commands.js` handles terminal parsing and uptime independently of the UI. Event names and dates remain factual while selected commit subjects carry the coding jokes.

Graph captions are measured after font loading and placed by `src/timeline/layout.js`. It samples the real rail and merge curves, avoids other captions and commit dots, and recalculates on resize and zoom. Displaced captions receive short dotted leaders. Every visible caption includes its date beneath the title, including birth, merges, and HEAD; quiet dots keep their dates in previews.


The graph ends at the "age++; wisdom still compiling…" commit. Athletics, photography, travel, and software merge into that same terminal node; life has no outgoing tail. Every source rail stops at the beginning of its merge curve. Photography resumes from the Japan merge as a new segment so its continued history does not leave a horizontal tail behind the merge. The cabinetmaking pause after Pál Csaba Asztalos is a dashed structural rail with no duplicate biography entry. It merges into Reopen the workshop, whose other parent is the return-from-Japan life commit. The October 2022 pause is one event on own-workshop.

Travel begins with Greece in 2013 and merges into the first-camera photography commit in 2018. It then resumes from photography for later journeys and joins HEAD. The 21 unlabelled travel commits preserve supplied years, repeat visits, the Jordan–Israel–Egypt backpacking route, and Japan in 2020–2021. Hover, focus, click, and terminal logs reveal their details. `git checkout travel` and its `trips` alias navigate to it.


`man life` prints a playful manual with coffee, undo, and planning options. Its SEE ALSO section points to `sudo make coffee`, which draws an ASCII cup with brief steam animation and reports a satisfied caffeine dependency. Both commands support Tab completion and stay in shell history; they only generate browser-local text. ASCII art is hidden from assistive technology while the meaningful result is announced.

Software includes wanderlustontheroad (2025), MapIT, PainCave, and the vulkan-from-scratch tutorial (2026). Disenginerate retains its original engine commit and records continuous development from December 2024 to the present. Year-only project and travel dates do not imply an exact month or completion status.

The click panel is implemented in `src/components/CommitDetails.vue`, with optional event facts in `src/timeline/details.js`. It keeps the selected ancestry highlighted, offers previous/next navigation along the selected branch, and resets its reading position when a different commit opens. Desktop reserves space beside the graph; the mobile sheet is teleported to the document body so graph clipping cannot constrain it.

The three supplied race photos have responsive AVIF and WebP variants at 480, 960, and up to 1440 pixels wide (no enlargement). Images preserve their composition, have descriptive alt text and dimensions, and load only when their commit is selected. AVIF uses 10-bit 4:4:4 at quality 80; WebP uses quality 92 and sharp chroma resampling. The smallest AVIF transfers are approximately 29 KiB (Leipzig), 100 KiB (Thun), and 37 KiB (Heartbeat). Larger variants are selected by screen size and density. Cards display a plain caption without a photo link. No original photo or GPS metadata is shipped. To regenerate from the supplied originals, run `node scripts/prepare-race-photos.mjs /path/to/originals` with `avifenc`, `cwebp`, and macOS `sips` installed.

Nature Resort Group includes the selected AI-assisted night-sky edit. Its responsive AVIF/WebP variants are 480, 960 and 1121 pixels wide and load only when the commit opens. The card uses a plain “Night sky” caption; the saved PNG retains its original provenance metadata. Regenerating race photos preserves manually added entries on other commits.

“A workshop of my own” includes a transparent cabinet cutout with a softer photographic finish. The built-in image editor was instructed to remove the room background with minimal noise/exposure cleanup, preserving the visible design and avoiding exaggerated sharpening or reconstructed wood grain. Transparent exports are provided at 480, 960 and 1440 pixels, plus a full PNG. The card uses a plain “From my own workshop” caption and displays the cutout directly against its own background. Commit photo captions do not display editing labels or Open photo links.

Five unedited photographs are attached to Downtown Inn Kyoto (red torii gates), Peace House Suzunami in Osaka (window reflection), National competition (saw and joinery), Slovenia travel (group photo) and Norway travel (rocky overlook). Only proportional resizing and format conversion are applied. Responsive AVIF/WebP widths are 480, 960 and up to 1440 pixels; the 960-pixel saw original has two variants and is never enlarged. All images load only inside the selected card.



Commit selections use shareable `?commit=<id>` URLs without server routes. Opening or closing a panel updates browser history; Back/Forward restores the previous selection. A direct link or refresh opens the matching commit immediately and skips the introduction. Hover previews do not write history. Share commit in the panel header uses the Clipboard API where available and offers a selected text field on local HTTP phone previews. Unknown IDs fall back to the normal graph. Previous/next includes quiet commits, updates the permalink, and centres the selected event. Navigation stops at the branch endpoints. Selecting an event traces its ancestry (a static highlight with reduced motion).

`src/timeline/stories.js` adapts the previous portfolio's biography and project descriptions into matching commit details. The 42 entry groups nine curriculum and project chapters, hackathons retain their separate events, and Schwarz IT separates internship and developer work. Other matching craft, school, Japan and photography entries retain their original stories with spelling cleaned up. Expandable sections keep longer entries readable; newer user-supplied dates and roles remain in `data.js`. New projects without old descriptions retain their supplied summaries.

The graph's native scrollbars are hidden because the draggable two-axis overview provides the visible position control. Wheel/trackpad scrolling, touch gestures, arrow keys and year jumps still work. Reading-panel scrollbars remain available for long descriptions.

About me uses `src/components/AboutCommit.vue`: a commit-inspired native dialog with a `git show life:ABOUT.md` header, author and branch metadata, and the original biography in a diff-like gutter. The approved Heartbeat glitch portrait preserves its orange neck warmer and medal and has transparent WebP variants at 480 and 960 pixels (about 82 and 262 KiB). The `heartbeat-glitch-restored-*` variants restore the actual face from the original Heartbeat photograph, aligned using the eye and mouth landmarks, colour matched and feathered inside a face-only mask. The cap, orange accessories, clothing and mint dissolve retain the approved artwork; the earlier exports remain available for comparison. It is requested only when About opens. Desktop pairs the text and portrait; phones stack them inside a scrollable dialog with a persistent close control. Escape, backdrop dismissal and focus return are retained.

The athlete branch starts at an inspectable, unlabelled junction commit on life (`athlete-start`, May 2025). Its ring marks the existing fork without adding a fake incoming merge. The detail panel identifies the outgoing amateur-athlete branch, and the same node participates in ancestry tracing and direct links.

Human languages are Hungarian (native), English (near-native) and German (B1), as supplied. `src/timeline/technologies.js` derives deduplicated project stacks from documented software entries and groups them for About. Project previews show three badges plus a remainder count; details and individual project sections show their full documented stacks. New projects without a supplied stack are left untagged rather than guessing their implementation.

Phones up to 700px wide default to a compact vertical Git log; larger screens default to the horizontal graph. The Log / Graph switch remembers an explicit choice in optional local storage. Both views use the same commit IDs, network, detail panels, direct links and heartbeat clock. `src/timeline/compact.js` projects the chronological network into narrow lanes beside newest-first event rows, preserving real fork/merge endpoints and grouping simultaneous commits before interpolating synthetic nodes. `src/components/CompactLog.vue` supports collapsible year groups, branch filters, year jumps, keyboard row navigation and focus return. Measured row heights accommodate long titles and wrapped stack badges, including 320px screens. During the introduction the compact renderer follows history from the origin to HEAD. The horizontal explorer and zoom controls are shown only in Graph mode; the log uses vertical scrolling.

Displayed branch names are lowercase Git-style slugs, such as `own-workshop`, `high-school`, `amateur-athlete`, `english-teacher` and `software-developer`. Internal IDs remain stable; canonical names and earlier aliases both work in the terminal. The old cabinetmaking-pause and workshop-germany links resolve to the retained workshop pause entries. High School replaces the earlier school caption; the hospitality completion caption is hidden, and the introductory subtitle is removed. France in 2026 follows Switzerland.

Hungary is included as a quiet travel commit in October 2025. The final life commit keeps its stable ID and uses the coding pun “age++; wisdom still compiling…” with the subject “chore: increment age, compile wisdom”.

The final graph caption has a reserved right-hand gutter and a preferred position beside HEAD, vertically centred on the node. Its display label breaks after `age++;` while the full title remains unchanged in details and the compact log. The placement solver still checks collisions and can fall back if that side is blocked.

The next seven numbered originals map to 42 Heilbronn (1), The Evergreen Hostel (2), English teacher (3), Build. Collaborate. Repeat. (4–6), and Return from Japan (7). Only resizing and conversion are applied. The HEIC and newer JPEG are decoded with macOS before export. Multi-photo entries in `src/timeline/photos.js` are ordered arrays; `detailsFor` normalizes all entries to `photos`. The hackathon card shows one image at a time with manual previous/next photo controls, a stable image area, and a counter. Only the displayed image is requested, and changing commits resets the gallery to its first image.
