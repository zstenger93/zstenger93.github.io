<script setup>
import {
  branchById,
  commits,
  years,
  merges,
  mergePath,
  revealAt,
  GRAPH_WIDTH,
  GRAPH_HEIGHT,
  GRAPH_END,
  INTRO_DURATION,
} from "../timeline/data.js";
import ConnectionGradients from "./ConnectionGradients.vue";
import {
  renderedRails,
  connectionGradients,
  gradientId,
  edgeGradient,
  edgeStroke,
} from "../timeline/railGradients.js";
const props = defineProps({
  graphWidth: { type: Number, required: true },
  graphHeight: { type: Number, required: true },
  progress: { type: Number, required: true },
  filter: { type: String, required: true },
  ancestryEdges: { type: Array, required: true },
  heartbeatEnabled: Boolean,
  heartDirection: { type: String, default: "forward" },
  heartPulses: { type: Array, required: true },
  heartTracing: Boolean,
  activeId: { type: String, default: null },
  heartLit: { type: Set, required: true },
  pinned: { type: String, default: null },
  mergeReaction: { type: Object, default: null },
  personality: { type: Object, default: null },
  captionLayouts: { type: Object, required: true },
  reducedMotion: Boolean,
});
const emit = defineEmits(["hover", "leave", "focus", "select"]);
function branchVisible(id) {
  return props.filter === "all" || props.filter === id;
}
function commitVisible(commit) {
  return props.progress * INTRO_DURATION >= revealAt(commit.x);
}
function mergeColors(commit) {
  return [
    ...(commit.merges ?? []).map((id) => branchById(id).color),
    branchById(commit.branch).color,
  ].join(", ");
}
function eventStyle(commit) {
  return {
    left: (commit.x / GRAPH_WIDTH) * 100 + "%",
    top: (branchById(commit.branch).y / GRAPH_HEIGHT) * 100 + "%",
    "--branch-color": branchById(commit.branch).color,
  };
}
function captionStyle(commit) {
  const layout = props.captionLayouts[commit.id];
  if (!layout) return {};
  return {
    left: layout.left - (commit.x / GRAPH_WIDTH) * props.graphWidth + 17 + "px",
    top:
      layout.top -
      (branchById(commit.branch).y / GRAPH_HEIGHT) * props.graphHeight +
      17 +
      "px",
    bottom: "auto",
    right: "auto",
    textAlign: commit.labelPlacement === "below" ? "center" : "left",
  };
}
</script>
<template>
  <div
    class="graph-canvas"
    :style="{ width: `${graphWidth}px`, height: `${graphHeight}px` }"
  >
    <svg
      class="graph-lines"
      :viewBox="`0 0 ${GRAPH_WIDTH} ${GRAPH_HEIGHT}`"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <ConnectionGradients
        prefix="timeline"
        :connections="connectionGradients"
      />
      <ConnectionGradients
        prefix="ancestry"
        :connections="ancestryEdges.map(edgeGradient)"
      />
      <defs>
        <clipPath id="timeline-reveal">
          <rect
            x="0"
            y="0"
            :width="
              progress === 1 ? GRAPH_WIDTH : 100 + progress * (GRAPH_END - 100)
            "
            :height="GRAPH_HEIGHT"
          />
        </clipPath>
        <linearGradient id="rail-fade">
          <stop offset="0" stop-color="#e5e9f0" stop-opacity=".04" />
          <stop offset="1" stop-color="#e5e9f0" stop-opacity=".15" />
        </linearGradient>
      </defs>
      <line
        v-for="year in years"
        :key="year.year"
        :x1="year.x"
        y1="16"
        :x2="year.x"
        :y2="GRAPH_HEIGHT - 46"
        class="year-guide graph-decoration"
      />
      <g clip-path="url(#timeline-reveal)">
        <path
          v-for="rail in renderedRails"
          :key="rail.key"
          :d="rail.path"
          :stroke="
            rail.gradient
              ? `url(#${gradientId('timeline', `fork-${rail.key}`)})`
              : rail.branch.color
          "
          :stroke-dasharray="rail.paused ? '5 7' : undefined"
          class="branch-path"
          :class="{ 'branch-dimmed': !branchVisible(rail.branch.id) }"
          vector-effect="non-scaling-stroke"
        />
        <g
          v-for="merge in merges"
          :key="merge.id"
          :class="{
            'branch-dimmed': !(
              branchVisible(merge.from) || branchVisible(merge.to)
            ),
          }"
        >
          <path
            :d="mergePath(merge)"
            :stroke="`url(#${gradientId('timeline', `merge-${merge.id}`)})`"
            class="merge-path"
            vector-effect="non-scaling-stroke"
          />
        </g>
      </g>
      <g v-if="ancestryEdges.length" class="ancestry-layer" aria-hidden="true">
        <path
          v-for="edge in ancestryEdges"
          :key="edge.id"
          :d="edge.path"
          :stroke="edgeStroke(edge, 'ancestry')"
          class="ancestry-path"
          :stroke-dasharray="edge.paused ? '5 7' : undefined"
          vector-effect="non-scaling-stroke"
        />
      </g>
      <g
        v-if="heartbeatEnabled"
        class="heartbeat-layer"
        :data-direction="heartDirection"
        aria-hidden="true"
      >
        <g
          v-for="pulse in heartPulses"
          :key="pulse.id"
          class="heart-pulse"
          :class="{
            'branch-dimmed': !branchVisible(pulse.branch) && !heartTracing,
          }"
          :style="{ color: pulse.color }"
        >
          <circle
            class="heart-aura"
            :cx="pulse.point.x"
            :cy="pulse.point.y"
            r="10"
            :fill="pulse.color"
          />
          <circle
            class="heart-core"
            :cx="pulse.point.x"
            :cy="pulse.point.y"
            r="3.5"
            :fill="pulse.color"
          />
        </g>
      </g>
    </svg>
    <svg
      class="caption-leaders"
      :viewBox="`0 0 ${graphWidth} ${graphHeight}`"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        v-for="commit in commits.filter(
          (commit) =>
            commit.showLabel !== false &&
            branchVisible(commit.branch) &&
            commitVisible(commit),
        )"
        :key="commit.id"
        :d="captionLayouts[commit.id]?.leader ?? ''"
        :stroke="branchById(commit.branch).color"
      />
    </svg>
    <div
      v-for="commit in commits"
      :key="commit.id"
      class="commit"
      :class="{
        revealed: commitVisible(commit),
        'commit-filtered': !branchVisible(commit.branch),
        'commit-below': commit.below,
        'commit-active': activeId === commit.id,
        'merge-commit': commit.merges,
        'branch-point': Boolean(commit.forks),
        'birth-commit': commit.id === 'hello-world',
        'race-commit': commit.branch === 'athlete',
        'quiet-commit': commit.showLabel === false,
        'beat-hit': heartLit.has(commit.id),
        'living-head': commit.tag === 'HEAD' && heartbeatEnabled,
      }"
      :style="eventStyle(commit)"
      :inert="!commitVisible(commit) || !branchVisible(commit.branch)"
    >
      <button
        type="button"
        class="commit-button"
        :data-commit="commit.id"
        :aria-label="`${commit.title.replaceAll('\n', ' ')}. ${commit.date}. ${branchById(commit.branch).name}${commit.merges ? ', merge commit' : commit.forks ? ', branch point' : ''}. Open commit details.`"
        :aria-expanded="activeId === commit.id"
        :aria-controls="
          activeId === commit.id
            ? pinned
              ? 'commit-details'
              : 'commit-preview'
            : undefined
        "
        @pointerenter="emit('hover', $event, commit)"
        @pointerleave="emit('leave')"
        @focus="emit('focus', commit)"
        @blur="emit('leave')"
        @click.stop="emit('select', commit)"
      >
        <span
          v-if="mergeReaction?.id === commit.id && !reducedMotion"
          :key="`merge-${mergeReaction.key}`"
          class="merge-bloom"
          :style="{
            background: `conic-gradient(${mergeColors(commit)}, ${branchById(commit.branch).color})`,
          }"
          aria-hidden="true"
        ></span>
        <span
          v-if="personality?.id === commit.id"
          :key="`personality-${personality.key}`"
          class="personality-effect"
          :data-personality="
            commit.id === 'heartbeat-ultra' ? 'ecg' : commit.branch
          "
          aria-hidden="true"
        >
          <svg
            v-if="commit.branch === 'photography'"
            class="shutter-icon"
            viewBox="-32 -32 64 64"
          >
            <circle r="24" />
            <g>
              <path
                v-for="angle in [0, 60, 120, 180, 240, 300]"
                :key="angle"
                d="M 0 -7 L 7 -23 L 22 -10 L 7 0 Z"
                :transform="`rotate(${angle})`"
              />
            </g>
          </svg>
          <svg
            v-else-if="
              ['cabinetmaker', 'buildingcarpenter', 'workshop'].includes(
                commit.branch,
              )
            "
            class="toolpath-icon"
            viewBox="-32 -32 64 64"
          >
            <path
              d="M -22 8 V -18 H 20 V 20 H -10 V -8 H 7 V 8"
              pathLength="1"
            />
          </svg>
          <svg
            v-else-if="['software', 'disenginerate'].includes(commit.branch)"
            class="compile-icon"
            viewBox="-44 -24 88 48"
          >
            <path
              d="M -26 -12 L -36 0 L -26 12 M 26 -12 L 36 0 L 26 12 M 8 -17 L -8 17"
            />
            <rect
              class="compile-scanner"
              x="-42"
              y="-21"
              width="8"
              height="42"
            />
          </svg>
          <svg
            v-else-if="commit.id === 'heartbeat-ultra'"
            class="ecg-icon"
            viewBox="-40 -28 80 56"
          >
            <path
              d="M -37 0 H -19 L -12 -7 L -6 15 L 2 -24 L 10 10 L 17 0 H 37"
              pathLength="1"
            />
          </svg>
        </span>
        <span class="commit-dot" aria-hidden="true"><span
          v-if="commit.merges || commit.forks"
          class="merge-center"
        ></span></span>
        <span
          v-if="commit.showLabel !== false"
          class="commit-caption"
          :class="{ 'caption-preserve-lines': commit.label?.includes('\n') }"
          :style="captionStyle(commit)"
        ><span v-if="commit.id === 'hello-world'" class="birth-year">1993</span><span class="commit-title">{{ commit.label || commit.title }}</span><span class="commit-date">{{ commit.date }}</span><span v-if="commit.tag === 'HEAD'" class="head-tag">HEAD</span><span v-else-if="commit.merges" class="merge-label">merge commit</span></span>
      </button>
    </div>
    <div
      v-for="year in years"
      :key="`year-${year.year}`"
      class="year-label graph-decoration"
      :style="{ left: `${(year.x / GRAPH_WIDTH) * 100}%` }"
    >
      {{ year.year }}
    </div>
  </div>
</template>
