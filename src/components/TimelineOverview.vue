<script setup>
import { computed, ref } from "vue";
import {
  merges,
  mergePath,
  GRAPH_WIDTH,
  GRAPH_HEIGHT,
} from "../timeline/data.js";
import ConnectionGradients from "./ConnectionGradients.vue";
import {
  renderedRails,
  connectionGradients,
  gradientId,
} from "../timeline/railGradients.js";
const props = defineProps({
  graphWidth: { type: Number, required: true },
  graphHeight: { type: Number, required: true },
  viewWidth: { type: Number, required: true },
  viewHeight: { type: Number, required: true },
  scrollLeft: { type: Number, required: true },
  scrollTop: { type: Number, required: true },
  zoom: { type: Number, required: true },
  filter: { type: String, required: true },
});
const emit = defineEmits(["pan", "interact", "zoom", "reset"]);
const overview = ref(null);
const viewRatio = computed(() =>
  Math.min(1, props.viewWidth / props.graphWidth),
);
const heightRatio = computed(() =>
  Math.min(1, props.viewHeight / props.graphHeight),
);
const overviewLeft = computed(
  () => (props.scrollLeft / props.graphWidth) * 100,
);
const overviewTop = computed(() => (props.scrollTop / props.graphHeight) * 100);
let dragging = false,
  offsetX = 0,
  offsetY = 0;
function branchVisible(id) {
  return props.filter === "all" || props.filter === id;
}
function overviewMove(event) {
  if (!dragging || !overview.value) return;
  const bounds = overview.value.getBoundingClientRect();
  emit("pan", {
    left:
      ((event.clientX - bounds.left) / bounds.width - offsetX) *
      props.graphWidth,
    top:
      ((event.clientY - bounds.top) / bounds.height - offsetY) *
      props.graphHeight,
  });
}
function overviewDown(event) {
  if (event.button !== 0) return;
  emit("interact");
  const bounds = overview.value.getBoundingClientRect(),
    ratio = (event.clientX - bounds.left) / bounds.width,
    left = props.scrollLeft / props.graphWidth;
  offsetX =
    ratio >= left && ratio <= left + viewRatio.value
      ? ratio - left
      : viewRatio.value / 2;
  const ratioY = (event.clientY - bounds.top) / bounds.height,
    top = props.scrollTop / props.graphHeight;
  offsetY =
    ratioY >= top && ratioY <= top + heightRatio.value
      ? ratioY - top
      : heightRatio.value / 2;
  dragging = true;
  overview.value.setPointerCapture(event.pointerId);
  overviewMove(event);
}
function overviewUp() {
  dragging = false;
}
function setOverview(event) {
  emit("interact");
  emit("pan", {
    left:
      (Number(event.target.value) / 100) * (props.graphWidth - props.viewWidth),
  });
}
</script>
<template>
  <div class="timeline-navigation intro-chrome" style="--reveal-order: 4">
    <span class="overview-label">THE WHOLE STORY</span>
    <div
      ref="overview"
      class="overview"
      aria-hidden="true"
      @pointerdown="overviewDown"
      @pointermove="overviewMove"
      @pointerup="overviewUp"
      @pointercancel="overviewUp"
      @lostpointercapture="overviewUp"
    >
      <svg
        :viewBox="`0 0 ${GRAPH_WIDTH} ${GRAPH_HEIGHT}`"
        preserveAspectRatio="none"
      >
        <ConnectionGradients
          prefix="overview"
          :connections="connectionGradients"
        />
        <path
          v-for="rail in renderedRails"
          :key="rail.key"
          :d="rail.path"
          :stroke="
            rail.gradient
              ? `url(#${gradientId('overview', `fork-${rail.key}`)})`
              : rail.branch.color
          "
          fill="none"
          stroke-width="1.4"
          vector-effect="non-scaling-stroke"
          :opacity="branchVisible(rail.branch.id) ? 0.65 : 0.12"
        />
        <path
          v-for="merge in merges"
          :key="merge.id"
          :d="mergePath(merge)"
          :stroke="`url(#${gradientId('overview', `merge-${merge.id}`)})`"
          fill="none"
          stroke-width="1"
          vector-effect="non-scaling-stroke"
          opacity=".4"
        />
      </svg>
      <div
        class="overview-window"
        :style="{
          left: `${overviewLeft}%`,
          width: `${viewRatio * 100}%`,
          top: `${overviewTop}%`,
          height: `${heightRatio * 100}%`,
        }"
      >
        <span></span><span></span>
      </div>
    </div>
    <label class="sr-only">Timeline position<input
      type="range"
      min="0"
      max="100"
      :value="
        graphWidth > viewWidth
          ? (scrollLeft / (graphWidth - viewWidth)) * 100
          : 0
      "
      :disabled="viewRatio === 1"
      @input="setOverview"
    /></label>
    <div class="zoom-controls">
      <button
        type="button"
        aria-label="Zoom out"
        :disabled="zoom <= 0.75"
        @click="emit('zoom', -0.25)"
      >
        −
      </button><button
        type="button"
        class="zoom-value"
        aria-label="Reset timeline view"
        @click="emit('reset')"
      >
        {{ Math.round(zoom * 100) }}%
      </button><button
        type="button"
        aria-label="Zoom in"
        :disabled="zoom >= 2.5"
        @click="emit('zoom', 0.25)"
      >
        +
      </button>
    </div>
  </div>
</template>
