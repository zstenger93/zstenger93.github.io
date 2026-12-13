<script setup>
import {
  computed,
  nextTick,
  ref,
  watch,
  onMounted,
  onBeforeUnmount,
} from "vue";
import {
  branchById,
  GRAPH_END,
  INTRO_DURATION,
  revealAt,
} from "../timeline/data.js";
import {
  compactLayout,
  compactPulse,
  LOG_RAIL_WIDTH,
} from "../timeline/compact.js";
import { technologiesFor } from "../timeline/technologies.js";
import TechnologyBadges from "./TechnologyBadges.vue";
import ConnectionGradients from "./ConnectionGradients.vue";
import { edgeGradient, edgeStroke } from "../timeline/railGradients.js";
const props = defineProps({
  network: { type: Object, required: true },
  commits: { type: Array, required: true },
  filter: { type: String, default: "all" },
  selected: { type: String, default: null },
  ancestry: { type: Array, default: () => [] },
  pulses: { type: Array, default: () => [] },
  progress: { type: Number, default: 1 },
  playing: Boolean,
  reducedMotion: Boolean,
  interactive: Boolean,
});
const emit = defineEmits(["select"]);
const root = ref(null),
  collapsed = ref(new Set());
const measuredHeights = ref({});
let resizeObserver;
function measureRows() {
  const next = { ...measuredHeights.value };
  let changed = false;
  for (const node of root.value?.querySelectorAll("[data-log-commit]") ?? []) {
    const style = getComputedStyle(node);
    let height =
      parseFloat(style.paddingTop) +
      parseFloat(style.paddingBottom) +
      parseFloat(style.borderBottomWidth);
    for (const child of node.children) {
      const childStyle = getComputedStyle(child);
      height +=
        child.getBoundingClientRect().height +
        parseFloat(childStyle.marginTop) +
        parseFloat(childStyle.marginBottom);
    }
    const needed = Math.ceil(height) + 2;
    if (next[node.dataset.logCommit] !== needed) {
      next[node.dataset.logCommit] = needed;
      changed = true;
    }
  }
  if (changed) measuredHeights.value = next;
}
onMounted(() => {
  resizeObserver = new ResizeObserver(measureRows);
  resizeObserver.observe(root.value);
  nextTick(measureRows);
  document.fonts?.ready.then(measureRows);
});
onBeforeUnmount(() => resizeObserver?.disconnect());
watch(collapsed, () => nextTick(measureRows));
const layout = computed(() =>
  compactLayout(
    props.network,
    props.commits,
    collapsed.value,
    props.filter,
    measuredHeights.value,
  ),
);
const ancestryIds = computed(
  () => new Set(props.ancestry.map((edge) => edge.id)),
);
const pulseDots = computed(() =>
  props.pulses.flatMap((pulse) => {
    const edge = layout.value.edges.find((edge) => edge.id === pulse.id);
    return edge
      ? [
          {
            id: pulse.id,
            color: pulse.color,
            ...compactPulse(edge, pulse.point.x),
          },
        ]
      : [];
  }),
);
const revealY = computed(() =>
  props.playing
    ? layout.value.timeY(100 + props.progress * (GRAPH_END - 100))
    : 0,
);
function toggleYear(year) {
  const next = new Set(collapsed.value);
  if (next.has(year)) next.delete(year);
  else next.add(year);
  collapsed.value = next;
}
async function locate(id, { focus = false } = {}) {
  const commit = props.commits.find((commit) => commit.id === id);
  if (!commit) return;
  if (collapsed.value.has(commit.year)) toggleYear(commit.year);
  await nextTick();
  const node = root.value?.querySelector(`[data-log-commit="${id}"]`);
  node?.scrollIntoView({
    block: "center",
    behavior: props.reducedMotion ? "instant" : "smooth",
  });
  if (focus) node?.focus({ preventScroll: true });
}
function focusCommit(id) {
  return locate(id, { focus: true });
}
function jumpToYear(year) {
  root.value?.querySelector(`[data-log-year="${year}"]`)?.scrollIntoView({
    block: "start",
    behavior: props.reducedMotion ? "instant" : "smooth",
  });
}
function onKey(event, id) {
  const rows = layout.value.rows;
  const index = rows.findIndex((row) => row.commit.id === id);
  let target;
  if (event.key === "ArrowDown") target = Math.min(rows.length - 1, index + 1);
  if (event.key === "ArrowUp") target = Math.max(0, index - 1);
  if (event.key === "Home") target = 0;
  if (event.key === "End") target = rows.length - 1;
  if (target === undefined) return;
  event.preventDefault();
  focusCommit(rows[target].commit.id);
}
watch(
  () => props.filter,
  () => {
    root.value?.scrollTo({ top: 0 });
    nextTick(measureRows);
  },
);
watch([() => props.progress, () => props.playing], () => {
  if (props.playing)
    nextTick(() =>
      root.value?.scrollTo({
        top: Math.max(0, revealY.value - (root.value?.clientHeight ?? 0) / 2),
      }),
    );
});
function anchorId() {
  const center =
    (root.value?.scrollTop ?? 0) + (root.value?.clientHeight ?? 0) / 2;
  return (
    layout.value.rows.find((row) => row.y >= center)?.commit.id ??
    layout.value.rows.at(-1)?.commit.id
  );
}
function reset() {
  root.value?.scrollTo({
    top: 0,
    behavior: props.reducedMotion ? "instant" : "smooth",
  });
}
defineExpose({ locate, focusCommit, jumpToYear, anchorId, reset });
</script>
<template>
  <div
    ref="root"
    class="compact-log"
    role="region"
    aria-label="Compact life history, newest first"
    :inert="!interactive"
    tabindex="0"
  >
    <div class="log-canvas" :style="{ height: `${layout.height}px` }">
      <svg
        class="log-rails"
        :width="LOG_RAIL_WIDTH"
        :height="layout.height"
        :viewBox="`0 0 ${LOG_RAIL_WIDTH} ${layout.height}`"
        aria-hidden="true"
      >
        <ConnectionGradients
          prefix="compact"
          :connections="
            layout.edges
              .filter((edge) => edge.kind === 'fork' || edge.kind === 'merge')
              .map(edgeGradient)
          "
        />
        <defs>
          <clipPath id="log-reveal">
            <rect
              x="0"
              :y="revealY"
              :width="LOG_RAIL_WIDTH"
              :height="layout.height - revealY"
            />
          </clipPath>
        </defs>
        <g clip-path="url(#log-reveal)">
          <path
            v-for="edge in layout.edges"
            :key="edge.id"
            :d="edge.path"
            :stroke="edgeStroke(edge, 'compact')"
            class="log-rail"
            :stroke-dasharray="edge.paused ? '3 5' : undefined"
            :class="{ 'log-ancestor': ancestryIds.has(edge.id) }"
          />
          <g
            v-for="row in layout.rows"
            :key="row.commit.id"
            :opacity="
              !playing || progress * INTRO_DURATION >= revealAt(row.commit.x)
                ? 1
                : 0
            "
          >
            <circle
              :cx="layout.points.get(network.commitNodes.get(row.commit.id)).x"
              :cy="row.y"
              :r="row.commit.merges || row.commit.forks ? 5 : 3.5"
              :stroke="branchById(row.commit.branch).color"
              :fill="
                selected === row.commit.id
                  ? branchById(row.commit.branch).color
                  : 'var(--page)'
              "
              stroke-width="1.7"
            />
            <circle
              v-if="row.commit.merges || row.commit.forks"
              :cx="layout.points.get(network.commitNodes.get(row.commit.id)).x"
              :cy="row.y"
              r="1.5"
              :fill="branchById(row.commit.branch).color"
            />
          </g>
          <circle
            v-for="pulse in pulseDots"
            :key="pulse.id"
            :cx="pulse.x"
            :cy="pulse.y"
            r="3"
            :fill="pulse.color"
            class="log-pulse"
          />
        </g>
      </svg>
      <button
        v-for="header in layout.headers"
        :key="header.year"
        type="button"
        class="log-year"
        :style="{ top: `${header.top}px` }"
        :data-log-year="header.year"
        :aria-expanded="!header.folded"
        :aria-label="`${header.folded ? 'Expand' : 'Collapse'} ${header.year} commits`"
        @click="toggleYear(header.year)"
      >
        <span aria-hidden="true">{{ header.folded ? "›" : "⌄" }}</span>{{
          header.year
        }}<small>{{ header.count }}
          {{ header.count === 1 ? "commit" : "commits" }}</small>
      </button>
      <button
        v-for="row in layout.rows"
        :key="row.commit.id"
        type="button"
        class="log-row"
        :class="{
          'log-row-selected': selected === row.commit.id,
          'log-row-quiet': row.commit.showLabel === false,
        }"
        :style="{
          top: `${row.top}px`,
          height: `${row.height}px`,
          '--branch-color': branchById(row.commit.branch).color,
          opacity:
            !playing || progress * INTRO_DURATION >= revealAt(row.commit.x)
              ? 1
              : 0,
        }"
        :data-log-commit="row.commit.id"
        :aria-label="`${row.commit.title.replaceAll('\n', ' ')}. ${row.commit.date}. Open commit details.`"
        :aria-expanded="selected === row.commit.id"
        :aria-controls="
          selected === row.commit.id ? 'commit-details' : undefined
        "
        @click="emit('select', row.commit)"
        @keydown="onKey($event, row.commit.id)"
      >
        <span class="log-row-title">{{ row.commit.title.replaceAll("\n", " ")
        }}<span v-if="row.commit.tag === 'HEAD'" class="log-head">HEAD</span></span>
        <span class="log-row-meta"><span>{{ branchById(row.commit.branch).name }}</span><span>{{ row.commit.date }}</span></span>
        <TechnologyBadges :items="technologiesFor(row.commit)" :limit="2" />
      </button>
    </div>
  </div>
</template>
<style scoped>
.compact-log {
  position: absolute;
  inset: 0;
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  background: transparent;
}
.log-canvas {
  position: relative;
  min-width: 0;
}
.log-rails {
  position: absolute;
  inset: 0 auto auto 0;
  pointer-events: none;
  overflow: visible;
}
.log-rail {
  fill: none;
  stroke-width: 1.4;
  opacity: 0.5;
}
.log-ancestor {
  opacity: 1;
  stroke-width: 2.4;
  filter: drop-shadow(0 0 3px currentColor);
}
.log-pulse {
  filter: drop-shadow(0 0 3px #85d6b3);
}
.log-year {
  position: absolute;
  left: 0;
  right: 0;
  width: 100%;
  height: 42px;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 16px;
  border: 0;
  border-bottom: 1px solid #ffffff0d;
  background: var(--page);
  color: #d4dde7;
  text-align: left;
  font: 12px var(--mono);
}
.log-year > span {
  color: #85d6b3;
}
.log-year small {
  margin-left: auto;
  color: #8b9aaa;
  font-size: 10px;
}
.log-row {
  position: absolute;
  left: 102px;
  right: 0;
  width: calc(100% - 102px);
  padding: 10px 12px 10px 2px;
  border: 0;
  border-bottom: 1px solid #ffffff08;
  background: transparent;
  text-align: left;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  color: #e3e8ef;
}
.log-row:hover,
.log-row:focus-visible {
  background: #ffffff05;
}
.log-row-selected {
  background: #85d6b308;
  box-shadow: inset 2px 0 var(--branch-color);
  padding-left: 9px;
}
.log-row-title {
  display: block;
  font-size: 14px;
  line-height: 1.5;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.log-row-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 9px;
  margin-top: 5px;
  color: #8998a9;
  font: 10px/1.6 var(--mono);
}
.log-row-meta > span:first-child {
  color: var(--branch-color);
}
.log-row-quiet .log-row-title {
  font-size: 13px;
  font-weight: 450;
}
.log-head {
  display: inline-block;
  margin-left: 7px;
  padding: 1px 5px;
  border: 1px solid #85d6b34d;
  border-radius: 3px;
  color: #85d6b3;
  font: 9px var(--mono);
  vertical-align: middle;
}
.log-row :deep(.technology-badges) {
  gap: 4px;
  margin-top: 6px;
}
.log-row :deep(.technology-badges li) {
  font-size: 9px;
  padding: 1px 4px;
}
</style>
