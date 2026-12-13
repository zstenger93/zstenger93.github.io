<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { revealInCard } from "../maps/reveal.js";
import { mapTiles } from "../maps/coordinates.js";
import CloseIcon from "./CloseIcon.vue";
import {
  legProgress,
  pointAt,
  revealedPath,
  routeView,
  routeAnnotations,
} from "../maps/routes.js";
const props = defineProps({
  src: { type: String, required: true },
  label: { type: String, required: true },
  distance: { type: String, required: true },
});
const expanded = ref(false),
  selected = ref("all"),
  data = ref(null),
  error = ref(false),
  loading = ref(false);
const map = ref(null),
  width = ref(350),
  progress = ref(0),
  tilesFailed = ref(new Set());
const view = computed(() =>
  data.value ? routeView(data.value, selected.value, width.value) : null,
);
const tiles = computed(() =>
  view.value ? mapTiles(view.value.location, width.value, 240) : [],
);
const unavailable = computed(
  () =>
    tiles.value.length &&
    tiles.value.every((tile) => tilesFailed.value.has(tile.key)),
);
const rendered = computed(
  () =>
    view.value?.legs.map((leg) => {
      const done =
        data.value.legs.length === 1
          ? progress.value
          : legProgress(progress.value, leg.id, selected.value);
      return {
        ...leg,
        done,
        trace: revealedPath(leg.mapPoints, done),
        profileTrace: revealedPath(leg.profilePoints, done),
      };
    }) ?? [],
);
const active = computed(
  () =>
    rendered.value.find((leg) => leg.done > 0 && leg.done < 1) ??
    rendered.value.find((leg) => leg.done === 0) ??
    rendered.value.at(-1),
);
const marker = computed(() =>
  active.value ? pointAt(active.value.mapPoints, active.value.done) : null,
);
const profileMarker = computed(() =>
  active.value ? pointAt(active.value.profilePoints, active.value.done) : null,
);
const notes = computed(() =>
  view.value ? routeAnnotations(data.value, view.value) : [],
);
const revealedNotes = computed(() =>
  notes.value.filter(
    (note) =>
      rendered.value.find((leg) => leg.id === note.leg)?.done >= note.fraction,
  ),
);
const activeNoteId = ref(null);
const manualNote = ref(false);
const activeNote = computed(() =>
  revealedNotes.value.find((note) => note.id === activeNoteId.value),
);
const seenNotes = new Set();
let observer, controller, frame, noteTimer;
function noteLocation(note) {
  return `${note.lap ? `Lap ${note.lap}` : note.legName} · ${Number(note.km.toFixed(1))} km`;
}
function closeNote() {
  clearTimeout(noteTimer);
  activeNoteId.value = null;
  manualNote.value = false;
}
function showNote(note, automatic = false) {
  if (automatic && manualNote.value) return;
  clearTimeout(noteTimer);
  if (!automatic && activeNoteId.value === note.id) {
    closeNote();
    return;
  }
  activeNoteId.value = note.id;
  manualNote.value = !automatic;
  if (automatic) noteTimer = setTimeout(closeNote, 3000);
}
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
watch(revealedNotes, (visible) => {
  for (const note of visible) {
    if (seenNotes.has(note.id)) continue;
    seenNotes.add(note.id);
    if (!motion.matches) showNote(note, true);
  }
});
function stop() {
  cancelAnimationFrame(frame);
}
function replay() {
  stop();
  closeNote();
  seenNotes.clear();
  if (motion.matches) {
    progress.value = 1;
    return;
  }
  progress.value = 0;
  const laps = Math.max(
    1,
    ...data.value.legs
      .filter((leg) => selected.value === "all" || leg.id === selected.value)
      .map((leg) => leg.laps ?? 1),
  );
  const start = performance.now(),
    duration =
      selected.value === "all" && data.value?.legs.length > 1
        ? 10000
        : Math.max(5000, laps * 800);
  function tick(now) {
    progress.value = Math.min(1, (now - start) / duration);
    if (progress.value < 1) frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}
function motionChanged() {
  if (motion.matches) {
    stop();
    if (!manualNote.value) closeNote();
    progress.value = 1;
  }
}
motion.addEventListener("change", motionChanged);
async function open() {
  expanded.value = !expanded.value;
  if (!expanded.value) {
    stop();
    closeNote();
    controller?.abort();
    observer?.disconnect();
    return;
  }
  error.value = false;
  if (!data.value) {
    loading.value = true;
    controller = new AbortController();
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}${props.src}`, {
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Route unavailable");
      const loaded = await response.json();
      if (!loaded.legs?.length) throw new Error("Invalid route");
      data.value = loaded;
    } catch (reason) {
      if (reason.name !== "AbortError") error.value = true;
    } finally {
      loading.value = false;
    }
  }
  if (!expanded.value || !data.value) return;
  await nextTick();
  if (!map.value) return;
  width.value = map.value.clientWidth;
  observer?.disconnect();
  observer = new ResizeObserver(() => {
    if (map.value) width.value = map.value.clientWidth;
  });
  observer.observe(map.value);
  await nextTick();
  if (expanded.value) revealInCard(map.value.closest(".route-expanded"));
  replay();
}
watch(selected, replay);
onBeforeUnmount(() => {
  stop();
  closeNote();
  controller?.abort();
  observer?.disconnect();
  motion.removeEventListener("change", motionChanged);
});
</script>

<template>
  <div class="commit-route">
    <button
      class="route-toggle"
      type="button"
      :aria-expanded="expanded"
      :aria-controls="`route-${src.replaceAll('/', '-').replaceAll('.', '-')}`"
      @click="open"
    >
      <span>{{ label }}</span><span class="route-distance">{{ distance }}
        <svg viewBox="0 0 16 16" aria-hidden="true" :class="{ expanded }">
          <path d="m5 3 5 5-5 5" /></svg></span>
    </button>
    <section
      v-if="expanded"
      :id="`route-${src.replaceAll('/', '-').replaceAll('.', '-')}`"
      class="route-expanded"
      :aria-label="`${data?.title ?? 'Race'} route and elevation`"
    >
      <p v-if="loading" class="route-message" role="status">Loading course…</p>
      <p v-else-if="error" class="route-message" role="status">
        The course could not load. Close and reopen to retry.
      </p>
      <template v-else-if="view">
        <div class="route-controls">
          <div
            v-if="data.legs.length > 1"
            class="route-legs"
            role="group"
            aria-label="Course leg"
          >
            <button
              type="button"
              :aria-pressed="selected === 'all'"
              @click="selected = 'all'"
            >
              All
            </button>
            <button
              v-for="leg in data.legs"
              :key="leg.id"
              type="button"
              :aria-pressed="selected === leg.id"
              :style="{ '--leg-color': leg.color }"
              @click="selected = leg.id"
            >
              <span class="leg-dot" />{{ leg.name }}
            </button>
          </div>
          <span
            v-if="data.legs.length === 1"
            class="single-leg"
            :style="{ '--leg-color': data.legs[0].color }"
          ><span class="leg-dot" />{{ data.legs[0].name
          }}<span v-if="data.legs[0].laps > 1" class="lap-counter">· Lap
            {{
              Math.min(
                data.legs[0].laps,
                Math.floor(progress * data.legs[0].laps) + 1,
              )
            }}
            / {{ data.legs[0].laps }}</span></span>
          <button
            type="button"
            class="route-replay"
            aria-label="Replay course drawing"
            @click="replay"
          >
            ↻
          </button>
        </div>
        <div
          ref="map"
          class="route-map"
          role="group"
          :aria-label="`${data.title}: ${selected === 'all' ? data.legs.map((leg) => leg.name).join(', ') : selected} route`"
        >
          <div class="route-tiles" aria-hidden="true">
            <img
              v-for="tile in tiles"
              :key="tile.key"
              :src="tile.src"
              :style="{
                left: `${tile.left}px`,
                top: `${tile.top}px`,
                width: `${tile.size}px`,
                height: `${tile.size}px`,
              }"
              width="256"
              height="256"
              alt=""
              @error="tilesFailed.add(tile.key)"
            />
          </div>
          <svg
            class="route-overlay"
            :viewBox="`0 0 ${width} 240`"
            aria-hidden="true"
          >
            <path
              v-for="leg in rendered"
              :key="`${leg.id}-guide`"
              :d="leg.mapPath"
              :stroke="leg.color"
              class="route-guide"
            />
            <path
              v-for="leg in rendered"
              :key="leg.id"
              :d="leg.trace"
              :stroke="leg.color"
              class="route-trace"
            />
            <line
              v-for="note in revealedNotes"
              :key="`note-${note.id}`"
              :x1="note.mapPoint.x"
              :y1="note.mapPoint.y"
              :x2="note.pin.x"
              :y2="note.pin.y"
              :stroke="note.color"
              class="annotation-leader"
            />
            <circle
              v-if="marker"
              :cx="marker.x"
              :cy="marker.y"
              r="4"
              :fill="active.color"
              class="route-marker"
            />
          </svg>
          <button
            v-for="note in revealedNotes"
            :key="note.id"
            type="button"
            class="annotation-pin map-annotation"
            :data-note="note.id"
            :style="{
              left: `${note.pin.x}px`,
              top: `${note.pin.y}px`,
              '--note-color': note.color,
            }"
            :aria-label="`${note.text} — ${noteLocation(note)} (map)`"
            :aria-expanded="activeNoteId === note.id"
            @click="showNote(note)"
          >
            <span>{{ note.number }}</span>
          </button>
          <div
            v-if="activeNote"
            class="annotation-caption"
            role="status"
            :data-note="activeNote.id"
            :style="{
              '--note-color': activeNote.color,
              top: activeNote.pin.y > 120 ? '10px' : 'auto',
              bottom: activeNote.pin.y > 120 ? 'auto' : '22px',
              left: activeNote.pin.x > width / 2 ? '10px' : 'auto',
              right: activeNote.pin.x > width / 2 ? 'auto' : '10px',
            }"
          >
            <div class="annotation-meta">
              <span>{{ noteLocation(activeNote) }}</span><button
                type="button"
                aria-label="Close route annotation"
                @click="closeNote"
              >
                <CloseIcon />
              </button>
            </div>
            <p>{{ activeNote.text }}</p>
          </div>
          <span v-if="unavailable" class="route-map-note">Map tiles unavailable · route still shown</span>
          <a
            class="route-attribution"
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
          >© OpenStreetMap contributors</a>
        </div>
        <div class="profile-heading">
          <span>Elevation</span><span>metres · course kilometres</span>
        </div>
        <div class="profile-wrap">
          <svg
            class="route-profile"
            :viewBox="`0 0 ${width} 120`"
            role="img"
            aria-label="Course elevation profile, synchronised with the route drawing"
          >
            <path
              :d="`M32,12 H${width - 12} M32,92 H${width - 12}`"
              class="profile-grid"
            />
            <text x="0" y="16">{{ view.maxElevation }}</text>
            <text x="0" y="96">{{ view.minElevation }}</text>
            <text x="32" y="113">0</text>
            <text :x="width - 12" y="113" text-anchor="end">
              {{ view.totalDistance }} km
            </text>
            <path
              v-for="leg in rendered"
              :key="`${leg.id}-guide`"
              :d="leg.profilePath"
              :stroke="leg.color"
              class="profile-guide"
            />
            <path
              v-for="leg in rendered"
              :key="leg.id"
              :d="leg.profileTrace"
              :stroke="leg.color"
              class="profile-trace"
            />
            <path
              v-if="profileMarker"
              :d="`M${profileMarker.x},12 V92`"
              class="profile-cursor"
            />
            <circle
              v-if="profileMarker"
              :cx="profileMarker.x"
              :cy="profileMarker.y"
              r="3"
              :fill="active.color"
            />
          </svg>
          <button
            v-for="note in revealedNotes"
            :key="note.id"
            type="button"
            class="annotation-pin profile-annotation"
            :data-note="note.id"
            :style="{
              left: `${(note.profilePoint.x / width) * 100}%`,
              top: `${(note.profilePoint.y / 120) * 100}%`,
              '--note-color': note.color,
            }"
            :aria-label="`${note.text} — ${noteLocation(note)} (elevation profile)`"
            :aria-expanded="activeNoteId === note.id"
            @click="showNote(note)"
          >
            <span>{{ note.number }}</span>
          </button>
        </div>
        <div class="route-source">
          <span v-if="data.note">{{ data.note }}</span>
          <a :href="data.source" target="_blank" rel="noopener noreferrer">{{ data.sourceLabel ?? "Official course" }} ↗</a>
        </div>
      </template>
    </section>
  </div>
</template>

<style scoped>
.route-toggle {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: #8f9cab;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.route-distance {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #e0e5ec;
  text-decoration: underline dotted #83988b80;
  text-underline-offset: 4px;
}
.route-distance svg {
  width: 12px;
  height: 12px;
  fill: none;
  stroke: var(--branch-color);
  stroke-width: 1.5;
  flex-shrink: 0;
  transition: transform 0.2s;
}
.route-distance svg.expanded {
  transform: rotate(90deg);
}
.route-toggle:hover .route-distance {
  color: var(--branch-color);
  text-decoration-style: solid;
}
button:focus-visible {
  outline: 2px solid var(--branch-color);
  outline-offset: 3px;
}
.route-expanded {
  margin-top: 14px;
  border: 1px solid #ffffff15;
  border-radius: 7px;
  overflow: hidden;
  background: #11181e;
}
.route-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px;
  gap: 8px;
}
.single-leg {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 7px;
  color: #aab8c7;
  font: 10px var(--mono);
}
.route-legs {
  display: flex;
  gap: 3px;
}
.route-controls button {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 7px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  color: #aab8c7;
  font: 10px var(--mono);
  cursor: pointer;
}
.route-controls button[aria-pressed="true"] {
  color: #e5ebf1;
  background: #ffffff0a;
  border-color: #ffffff20;
}
.route-controls button:hover {
  color: white;
}
.leg-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--leg-color);
}
.route-controls .route-replay {
  font: 20px/1 var(--sans);
  padding: 2px 6px;
}
.route-map {
  position: relative;
  height: 240px;
  overflow: hidden;
  isolation: isolate;
  background: #1b242c;
}
.route-tiles {
  position: absolute;
  inset: 0;
  filter: grayscale(0.85) invert(0.92) hue-rotate(180deg) saturate(0.5)
    brightness(0.9);
}
.route-tiles img {
  position: absolute;
  display: block;
  max-width: none;
}
.route-overlay {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.route-guide,
.route-trace,
.profile-guide,
.profile-trace {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.route-guide {
  stroke-width: 2;
  opacity: 0.14;
}
.route-trace {
  stroke-width: 2.5;
  filter: drop-shadow(0 1px 1px #000);
}
.route-marker {
  stroke: #11181e;
  stroke-width: 1.5;
}
.route-attribution {
  position: absolute;
  bottom: 0;
  right: 0;
  padding: 2px 5px;
  background: #11181ee8;
  color: #aab8c7;
  font: 8px/1.5 var(--mono);
}
.route-map-note {
  position: absolute;
  top: 8px;
  left: 8px;
  right: 8px;
  font: 9px var(--mono);
  color: #bcc7d3;
}
.profile-heading,
.route-source {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 10px 0;
  color: #b6c2d0;
  font: 10px var(--mono);
}
.profile-heading span:last-child {
  color: #7e8d9f;
  font-size: 8px;
}
.route-profile {
  display: block;
  width: 100%;
}
.profile-wrap {
  position: relative;
  margin: 0 10px;
}
.annotation-leader {
  stroke-width: 1;
  stroke-dasharray: 2 3;
  opacity: 0.7;
}
.annotation-pin {
  position: absolute;
  transform: translate(-50%, -50%);
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  color: var(--note-color);
  z-index: 1;
}
.annotation-pin > span {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  border: 1px solid currentColor;
  border-radius: 50%;
  background: #11181ef5;
  font: 10px var(--mono);
  box-shadow: 0 1px 5px #0008;
}
.annotation-pin:hover > span,
.annotation-pin[aria-expanded="true"] > span {
  background: var(--note-color);
  color: #11181e;
  border-color: var(--note-color);
}
.profile-annotation > span {
  width: 15px;
  height: 15px;
  font-size: 9px;
}
.annotation-caption {
  position: absolute;
  z-index: 2;
  width: min(230px, calc(100% - 20px));
  padding: 7px 10px 10px;
  border: 1px solid color-mix(in srgb, var(--note-color), transparent 55%);
  border-radius: 5px;
  background: #11181ef5;
  box-shadow: 0 4px 14px #0005;
}
.annotation-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  color: var(--note-color);
  font: 9px var(--mono);
}
.annotation-meta button {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 3px;
  background: transparent;
  color: #aab8c7;
  cursor: pointer;
}
.annotation-meta button:hover {
  color: white;
  background: #ffffff10;
}
.annotation-caption p {
  margin: 3px 0 0;
  color: #e0e5ec;
  font: 12px/1.5 var(--sans);
}
.route-profile text {
  font: 9px var(--mono);
  fill: #8797a9;
}
.profile-grid {
  stroke: #ffffff13;
  fill: none;
  stroke-dasharray: 2 3;
}
.profile-guide {
  opacity: 0.15;
  stroke-width: 1.2;
}
.profile-trace {
  stroke-width: 1.7;
}
.profile-cursor {
  stroke: #ffffff50;
  stroke-width: 1;
  stroke-dasharray: 2 3;
}
.route-source {
  padding: 6px 10px 10px;
  font-size: 9px;
  color: #7e8d9f;
}
.route-source a {
  color: var(--branch-color);
  text-underline-offset: 3px;
}
.route-message {
  padding: 12px;
  color: #aab8c7;
  font: 11px/1.6 var(--mono);
}
@media (prefers-reduced-motion: reduce) {
  .route-distance svg {
    transition: none;
  }
}
</style>
