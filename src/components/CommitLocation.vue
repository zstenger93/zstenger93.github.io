<script setup>
import { computed, onBeforeUnmount, ref, watch, nextTick } from "vue";
import { revealInCard } from "../maps/reveal.js";
import { formatCoordinates, mapTiles, mapURL } from "../maps/coordinates.js";
const props = defineProps({
  location: { type: Object, required: true },
  commitId: { type: String, required: true },
});
const expanded = ref(false);
const map = ref(null);
const width = ref(360);
const failures = ref(new Set());
const hasMap = computed(
  () =>
    Number.isFinite(props.location.latitude) &&
    Number.isFinite(props.location.longitude),
);
const coordinates = computed(() =>
  hasMap.value ? formatCoordinates(props.location) : "",
);
const tiles = computed(() =>
  hasMap.value ? mapTiles(props.location, width.value, 210) : [],
);
const unavailable = computed(
  () =>
    tiles.value.length > 0 &&
    tiles.value.every((tile) => failures.value.has(tile.key)),
);
let observer;
watch(expanded, async (open) => {
  observer?.disconnect();
  if (!open) return;
  await nextTick();
  if (!map.value) return;
  width.value = map.value.clientWidth;
  observer = new ResizeObserver(() => {
    if (map.value) width.value = map.value.clientWidth;
  });
  observer.observe(map.value);
  await nextTick();
  if (expanded.value) revealInCard(map.value.closest(".location-expanded"));
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div class="commit-location">
    <button
      v-if="hasMap"
      type="button"
      class="location-toggle"
      :aria-expanded="expanded"
      :aria-controls="`chapter-map-${commitId}`"
      @click="expanded = !expanded"
    >
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
      <span class="location-place"><span class="location-name">{{ location.label }}</span><small>{{ coordinates }}</small></span>
    </button>
    <a
      v-else
      class="location-toggle"
      :href="mapURL(location)"
      target="_blank"
      rel="noopener noreferrer"
    >
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
      <span class="location-place">{{ location.label }}</span>
    </a>
    <div
      v-if="expanded && hasMap"
      :id="`chapter-map-${commitId}`"
      class="location-expanded"
    >
      <div
        ref="map"
        class="chapter-map"
        role="img"
        :aria-label="
          unavailable
            ? `Map unavailable. ${location.label}: ${coordinates}`
            : `Map of ${location.venue ?? location.label}`
        "
      >
        <div class="map-tiles" aria-hidden="true">
          <img
            v-for="tile in tiles"
            :key="tile.key"
            :src="tile.src"
            :style="{ left: `${tile.left}px`, top: `${tile.top}px` }"
            width="256"
            height="256"
            alt=""
            draggable="false"
            @error="failures.add(tile.key)"
          />
        </div>
        <span class="map-north" aria-hidden="true">↑ N</span>
        <svg class="map-pin" viewBox="0 0 24 32" aria-hidden="true">
          <path d="M12 31S1 18 1 12a11 11 0 1 1 22 0c0 6-11 19-11 19Z" />
          <circle cx="12" cy="12" r="3.5" />
        </svg>
        <span class="map-venue">{{ location.venue ?? location.label }}</span>
        <span v-if="unavailable" class="map-unavailable">Map unavailable. Coordinates are shown above.</span>
      </div>
      <div class="map-footer">
        <a :href="mapURL(location)" target="_blank" rel="noopener noreferrer">Open in Google Maps <span aria-hidden="true">↗</span></a>
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
        >© OpenStreetMap contributors</a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.commit-location {
  margin: 0;
}
.location-toggle {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  width: 100%;
  padding: 0;
  min-height: 36px;
  text-decoration: none;
  border: 0;
  background: none;
  text-align: left;
  color: #b6c2d0;
  cursor: pointer;
}
.location-toggle > svg {
  width: 15px;
  height: 20px;
  margin-top: 1px;
  flex: 0 0 auto;
  stroke: var(--branch-color);
  stroke-width: 1.5;
}
.location-place {
  min-width: 0;
  font: 13px/1.5 var(--sans);
}
.location-place small {
  display: block;
  color: #8d99a9;
  font: 10px/1.7 var(--mono);
  margin-top: 3px;
}
.location-name {
  text-decoration: underline;
  text-decoration-color: #83988b80;
  text-underline-offset: 4px;
  text-decoration-style: dotted;
}
.location-toggle:hover .location-name {
  text-decoration-style: solid;
  text-decoration-color: var(--branch-color);
}
.location-toggle:hover .location-place {
  color: #eef4fa;
}
.location-toggle:focus-visible {
  outline: 2px solid var(--branch-color);
  outline-offset: 3px;
  border-radius: 3px;
}
.location-expanded {
  margin-top: 12px;
  border: 1px solid #ffffff15;
  border-radius: 7px;
  overflow: hidden;
}
.chapter-map {
  position: relative;
  height: 210px;
  overflow: hidden;
  isolation: isolate;
  background: #1b242c;
}
.map-tiles {
  position: absolute;
  inset: 0;
  filter: grayscale(0.85) invert(0.92) hue-rotate(180deg) saturate(0.5)
    brightness(0.9);
}
.map-tiles img {
  position: absolute;
  display: block;
  max-width: none;
}
.map-north {
  position: absolute;
  top: 10px;
  right: 10px;
  border-radius: 3px;
  background: #10151bdd;
  padding: 3px 6px;
  color: #c9d0d9;
  font: 10px var(--mono);
}
.map-pin {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 24px;
  height: 32px;
  transform: translate(-50%, -100%);
  fill: var(--branch-color);
  stroke: #111820;
  stroke-width: 1.5;
  filter: drop-shadow(0 2px 3px #0009);
}
.map-pin circle {
  fill: #111820;
  stroke: none;
}
.map-venue {
  position: absolute;
  left: 50%;
  top: calc(50% + 7px);
  transform: translateX(-50%);
  max-width: calc(100% - 24px);
  width: max-content;
  padding: 4px 7px;
  border-radius: 3px;
  color: #d3dce8;
  background: #10151be8;
  font: 10px/1.5 var(--mono);
}
.map-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 8px 10px;
  background: #141b22;
}
.map-footer a {
  color: #9cabbc;
  font: 10px/1.5 var(--mono);
  text-underline-offset: 3px;
}
.map-footer a:first-child {
  color: var(--branch-color);
}
.map-unavailable {
  position: absolute;
  inset: auto 8px 8px;
  padding: 6px;
  border-radius: 3px;
  background: #10151bee;
  color: #aab8c8;
  font: 10px/1.5 var(--mono);
  text-align: center;
}
</style>
