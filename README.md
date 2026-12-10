# Zsolt — Life in branches

A Vue 3 portfolio built around a horizontal, interactive Git graph. Onyx supplies the dark design system and shared buttons; the graph is native SVG with accessible HTML commit buttons.

```sh
npm install
npm run dev
npm run build
npm test
npm run lint
```

The first visit in a browser tab plays a terminal introduction: a typed `git push origin life`, realistic successful-push output, a longer 5.9-second terminal hold, a brief dark handoff, the 6.4-second chronological graph reveal against the bare page, and a staggered 1.7-second entrance for the surrounding layout (14.25 seconds total). The terminal is an animation; it does not execute commands or contact GitHub. Replay and skip controls are available. Reduced-motion preferences show the completed graph immediately. Hover/focus previews a commit; clicking pins it. Branch filters, zoom, year jumps, horizontal scrolling, keyboard navigation, and the draggable overview explore the history. Detailed story pages are deliberately deferred.

Edit dates, branches, summaries, coordinates, and merge connections in `src/timeline/data.js`. The page fits the viewport; the graph scrolls internally in both directions, with a draggable two-axis overview. The scale compresses quiet years to give each chapter space. The building-carpentry branch ends in 2018; cabinetmaking ends in October 2022 and pauses during Japan. Nagy és Társai is building carpentry; the other two employers and the workshop are cabinetmaking. Merge links represent narrative intersections, not employment periods. The workshop has separate 2010–February 2020 and September 2021–October 2022 segments. School, hospitality, and English teaching are finite branches; the seven selected endurance races appear as individual commits. The overlap between the first two Japan jobs is intentional. Peace House starts in February 2020, per the corrected date.

`src/main.js` and `src/App.vue` are the active application. The original React components, assets, and biography constants are retained as reference material and are not included in the Vue build. The previous email contact component and its environment configuration remain untouched; the active page links to LinkedIn for contact.

Browser checks use Playwright with the locally installed Google Chrome:

```sh
npm run test:browser
```

The layout assembles with traced SVG borders and dividers, followed by staggered controls. Moving neon signals follow individual rail segments and merge paths, so they respect workshop gaps. Signals can be switched off and are automatically omitted for reduced-motion preferences. Commit previews include a small branch-specific programming joke.
