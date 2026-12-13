<script setup>
import { computed, ref } from "vue";
import { materialFrame } from "../timeline/introBackdrop.js";
function sawBlade(radius, teeth) {
  const point = (angle, distance) =>
    `${(Math.cos(angle) * radius * distance).toFixed(2)},${(Math.sin(angle) * radius * distance).toFixed(2)}`;
  const pitch = (Math.PI * 2) / teeth;
  let path = `M${point(0, 0.86)}`;
  for (let i = 0; i < teeth; i++) {
    const angle = i * pitch;
    // A hollow gullet rises to a forward cutting tip, with a steep relieved back.
    path += ` Q${point(angle + pitch * 0.22, 0.77)} ${point(angle + pitch * 0.44, 0.85)} L${point(angle + pitch * 0.82, 1)} L${point(angle + pitch * 0.85, 0.89)} L${point(angle + pitch, 0.86)}`;
  }
  return path + "Z";
}
const props = defineProps({
  elapsed: { type: Number, required: true },
  orientation: { type: String, default: "horizontal" },
});
const svg = ref(null);
const width = window.innerWidth,
  height = window.innerHeight;
const smooth = (value) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};
const vertical = computed(() => props.orientation === "vertical");
const patternTransform = computed(() =>
  vertical.value
    ? `matrix(0 ${-height / 1600} ${width / 900} 0 0 ${height})`
    : `scale(${width / 1600} ${height / 900})`,
);
const bladeAspect = computed(() =>
  vertical.value
    ? height / 1600 / (width / 900)
    : width / 1600 / (height / 900),
);
function project(point) {
  return vertical.value
    ? { x: (point.y * width) / 900, y: ((1600 - point.x) * height) / 1600 }
    : { x: (point.x * width) / 1600, y: (point.y * height) / 900 };
}
let targets,
  targetScroll = 0;
function readTargets() {
  const paths = [
    ...document.querySelectorAll(
      vertical.value
        ? ".log-rails .log-rail"
        : ".graph-lines .branch-path, .graph-lines .merge-path",
    ),
  ].filter((path) => {
    if (!vertical.value) return true;
    const rect = path.getBoundingClientRect();
    return rect.bottom >= -80 && rect.top <= height + 80;
  });
  if (!paths.length) return null;
  return paths.map((path) => {
    const matrix = path.getScreenCTM();
    const length = path.getTotalLength();
    const axis = vertical.value ? "y" : "x";
    const first = path.getPointAtLength(0).matrixTransform(matrix)[axis];
    const last = path.getPointAtLength(length).matrixTransform(matrix)[axis];
    const direction = last >= first ? 1 : -1;
    function boundary(value) {
      let low = 0,
        high = length;
      for (let i = 0; i < 18; i++) {
        const middle = (low + high) / 2;
        if (
          direction *
            (path.getPointAtLength(middle).matrixTransform(matrix)[axis] -
              value) <
          0
        )
          low = middle;
        else high = middle;
      }
      return (low + high) / 2;
    }
    const limit = vertical.value ? height : width;
    const start = boundary(direction > 0 ? -80 : limit + 80);
    const end = boundary(direction > 0 ? limit + 80 : -80);
    return {
      element: path,
      color: getComputedStyle(path).stroke,
      points: Array.from({ length: 81 }, (_, i) =>
        path.getPointAtLength(start + ((end - start) * i) / 80),
      ),
    };
  });
}
const frame = computed(() => {
  const base = materialFrame(props.elapsed);
  const merge = smooth((props.elapsed - 3600) / 2100);
  const scroll = document.querySelector(".compact-log")?.scrollTop ?? 0;
  if (
    merge &&
    (!targets ||
      (vertical.value && Math.abs(scroll - targetScroll) > height / 3))
  ) {
    targets = readTargets();
    targetScroll = scroll;
  }
  const matrices = targets?.map((target) => target.element.getScreenCTM());
  return {
    ...base,
    merge,
    paths: base.paths.map((path, index) => {
      const target = targets?.[index % targets.length];
      const matrix = matrices?.[index % targets.length];
      const points = base.points[index];
      return {
        color: merge > 0.65 && target ? target.color : base.color,
        d: points
          .map((point, i) => {
            const end =
              target && matrix
                ? target.points[i].matrixTransform(matrix)
                : project(point);
            const { x, y } = project(point);
            return `${i ? "L" : "M"}${(x + (end.x - x) * merge).toFixed(1)},${(y + (end.y - y) * merge).toFixed(1)}`;
          })
          .join(" "),
      };
    }),
  };
});
const fade = computed(() => 1 - smooth((props.elapsed - 5500) / 1000));
</script>

<template>
  <div
    class="intro-material-layer"
    :style="{ opacity: fade }"
    aria-hidden="true"
  >
    <svg
      ref="svg"
      class="intro-material"
      :viewBox="`0 0 ${width} ${height}`"
      preserveAspectRatio="none"
      :data-material-phase="frame.phase"
      :data-material-layout="orientation"
    >
      <g
        fill="none"
        stroke-width="1"
        stroke-linejoin="round"
        :opacity="frame.opacity"
      >
        <path
          v-for="(path, index) in frame.paths"
          :key="index"
          :d="path.d"
          :stroke="path.color"
        />
      </g>
      <g :transform="patternTransform" fill="none">
        <g stroke="#cba069" :opacity="frame.knotOpacity">
          <g
            v-for="(blade, index) in [
              { x: 310, y: 450, r: 118 },
              { x: 1310, y: 180, r: 67 },
            ]"
            :key="index"
            :transform="`translate(${blade.x} ${blade.y}) scale(1 ${bladeAspect}) rotate(${elapsed / (index ? -45 : 55)})`"
          >
            <path
              :d="sawBlade(blade.r, index ? 18 : 28)"
              fill="#101216"
              stroke-width="1.5"
            />
            <circle :r="blade.r * 0.13" stroke-width="2" />
            <path
              v-for="slot in 3"
              :key="slot"
              :d="`M${blade.r * 0.85} 0 C${blade.r * 0.75} 0 ${blade.r * 0.69} ${blade.r * 0.1} ${blade.r * 0.65} ${blade.r * 0.16}`"
              :transform="`rotate(${slot * 120})`"
              stroke-width="2"
              stroke-linecap="round"
            />
          </g>
        </g>
        <g
          :stroke="frame.color"
          :opacity="frame.nodeOpacity * (1 - frame.merge)"
        >
          <circle
            v-for="(node, index) in frame.nodes"
            :key="index"
            :cx="node.x"
            :cy="node.y"
            r="3"
            fill="#101216"
          />
          <g v-for="(chip, index) in frame.chips" :key="`chip${index}`">
            <rect
              :x="chip.x"
              :y="chip.y"
              width="64"
              height="46"
              rx="3"
              fill="#101216"
            />
            <rect
              :x="chip.x + 8"
              :y="chip.y + 8"
              width="48"
              height="30"
              rx="1"
            />
            <path
              v-for="pin in 7"
              :key="pin"
              :d="`M${chip.x + pin * 8} ${chip.y - 7}v7 M${chip.x + pin * 8} ${chip.y + 46}v7`"
            />
          </g>
        </g>
      </g>
      <circle
        v-if="frame.merge > 0.5"
        :cx="vertical ? width * 0.16 : width * (0.5 + frame.merge * 0.42)"
        :cy="vertical ? height * (0.85 - frame.merge * 0.6) : height * 0.5"
        r="5"
        fill="#b9ffde"
        :opacity="Math.sin(frame.merge * Math.PI)"
      />
    </svg>
  </div>
</template>

<style scoped>
.intro-material-layer {
  position: fixed;
  inset: 0;
  z-index: 45;
  background: #101216;
  pointer-events: none;
}
.intro-material {
  width: 100%;
  height: 100%;
}
</style>
