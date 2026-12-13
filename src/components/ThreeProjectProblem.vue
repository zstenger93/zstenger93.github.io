<script setup>
import {
  computed,
  ref,
  onMounted,
  onBeforeUnmount,
  onActivated,
  onDeactivated,
} from "vue";
import { balancedPair, advanceGravity } from "../timeline/projectGravity.js";
const svg = ref(null);
const paused = ref(
  window.matchMedia("(prefers-reduced-motion: reduce)").matches,
);
const bodies = ref([]);
let frame,
  previous,
  dragging,
  active = true;
const names = ["Disenginerate", "PainCave", "MapIT"];
const colors = ["#70c3f5", "#e6b564", "#85d6b3"];
function reset() {
  bodies.value = balancedPair().map((body, i) => ({
    ...body,
    name: names[i],
    color: colors[i],
    trail: [],
  }));
}
reset();
const camera = computed(() => {
  const points = bodies.value.flatMap((body) => [body, ...body.trail]);
  const minX = Math.min(...points.map((p) => p.x)),
    maxX = Math.max(...points.map((p) => p.x));
  const minY = Math.min(...points.map((p) => p.y)),
    maxY = Math.max(...points.map((p) => p.y));
  return {
    x: (minX + maxX) / 2,
    y: (minY + maxY) / 2,
    scale: Math.min(
      1.4,
      480 / Math.max(1, maxX - minX),
      220 / Math.max(1, maxY - minY),
    ),
  };
});
function screen(point) {
  return {
    x: 300 + (point.x - camera.value.x) * camera.value.scale,
    y: 170 + (point.y - camera.value.y) * camera.value.scale,
  };
}
function trailPath(body) {
  return body.trail
    .map((point, index) => {
      const p = screen(point);
      return `${index ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");
}
function tick(now) {
  if (!active) return;
  if (!paused.value && previous) {
    const elapsed = Math.min(0.05, (now - previous) / 1000);
    const count = Math.ceil(elapsed / (1 / 240));
    for (let i = 0; i < count; i++)
      advanceGravity(bodies.value, elapsed / count, dragging);
    bodies.value.forEach((body) => {
      body.trail.push({ x: body.x, y: body.y });
      if (body.trail.length > 220) body.trail.shift();
    });
  }
  previous = now;
  frame = requestAnimationFrame(tick);
}
function start() {
  cancelAnimationFrame(frame);
  active = true;
  previous = null;
  frame = requestAnimationFrame(tick);
}
function stop() {
  active = false;
  cancelAnimationFrame(frame);
}
function addProject() {
  if (bodies.value.length === 3) return;
  bodies.value.push({
    x: 0,
    y: -145,
    vx: 42,
    vy: 12,
    mass: 1,
    name: names[2],
    color: colors[2],
    trail: [],
  });
}
function move(event) {
  if (dragging === undefined) return;
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
    svg.value.getScreenCTM().inverse(),
  );
  const body = bodies.value[dragging];
  body.x = camera.value.x + (point.x - 300) / camera.value.scale;
  body.y = camera.value.y + (point.y - 170) / camera.value.scale;
  body.vx = 0;
  body.vy = 0;
}
function grab(event, index) {
  dragging = index;
  event.currentTarget.setPointerCapture(event.pointerId);
  move(event);
}
function nudge(event, index) {
  const directions = {
    ArrowLeft: [-12, 0],
    ArrowRight: [12, 0],
    ArrowUp: [0, -12],
    ArrowDown: [0, 12],
  };
  const direction = directions[event.key];
  if (!direction) return;
  event.preventDefault();
  event.stopPropagation();
  bodies.value[index].x += direction[0] / camera.value.scale;
  bodies.value[index].y += direction[1] / camera.value.scale;
}
onMounted(start);
onActivated(start);
onDeactivated(stop);
onBeforeUnmount(stop);
</script>

<template>
  <section class="project-problem" aria-label="The Three Side-Project Problem">
    <h3>The Three Side-Project Problem</h3>
    <p>
      {{
        bodies.length === 2
          ? "Two projects. A suspiciously healthy balance."
          : "Three projects. There goes the balance."
      }}
    </p>
    <svg
      ref="svg"
      viewBox="0 0 600 320"
      aria-label="Interactive project gravity sandbox"
    >
      <path
        v-for="(body, index) in bodies"
        :key="`trail${index}`"
        :d="trailPath(body)"
        :stroke="body.color"
        fill="none"
        opacity=".4"
      />
      <g
        v-for="(body, index) in bodies"
        :key="body.name"
        :transform="`translate(${screen(body).x} ${screen(body).y})`"
      >
        <circle r="20" :fill="body.color" opacity=".08" />
        <circle
          class="project-body"
          r="11"
          :fill="body.color"
          tabindex="0"
          role="button"
          :aria-label="`Move ${body.name} with arrow keys or drag`"
          @pointerdown="grab($event, index)"
          @pointermove="move"
          @pointerup="dragging = undefined"
          @pointercancel="dragging = undefined"
          @lostpointercapture="dragging = undefined"
          @keydown="nudge($event, index)"
        />
        <text y="-24" text-anchor="middle" :fill="body.color">
          {{ body.name }}
        </text>
      </g>
    </svg>
    <p class="project-model">
      Newtonian gravity · softened close encounters · numerical orbits
    </p>
    <p class="project-instructions">
      Drag a project. Arrow keys move focused nodes. The view follows the
      projects; space has no walls.
    </p>
    <div class="project-controls">
      <button type="button" @click="paused = !paused">
        {{ paused ? "Resume orbits" : "Pause orbits" }}
      </button>
      <button type="button" @click="reset">Reset priorities</button>
      <button type="button" :disabled="bodies.length === 3" @click="addProject">
        {{
          bodies.length === 3 ? "Scope creep achieved" : "Start a third project"
        }}
      </button>
    </div>
    <p class="project-comment">
      {{
        bodies.length === 2
          ? "// Work-life balance. Temporarily reproducible."
          : "// It was stable until I had another idea."
      }}
    </p>
  </section>
</template>

<style scoped>
.project-problem {
  margin: 16px 0;
  padding: 18px;
  border: 1px solid #85d6b333;
  border-radius: 10px;
  background: #10161b;
  color: #a7b3c3;
}
h3 {
  color: #dce5ed;
  font-size: 15px;
  margin: 0 0 8px;
}
p {
  font: 11px/1.6 var(--mono);
  white-space: normal;
}
svg {
  display: block;
  width: 100%;
  background: radial-gradient(ellipse at center, #85d6b308, transparent 70%);
}
text {
  font: 11px var(--mono);
  pointer-events: none;
}
.project-body {
  cursor: grab;
  touch-action: none;
  outline: none;
}
.project-body:focus-visible {
  stroke: white;
  stroke-width: 3px;
}
.project-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
button {
  border: 1px solid #748b9e66;
  border-radius: 4px;
  background: transparent;
  padding: 8px;
  color: #c4d2df;
  font: 11px var(--mono);
  cursor: pointer;
}
button:hover {
  border-color: #85d6b3;
  color: #85d6b3;
}
button:focus-visible {
  outline: 2px solid #85d6b3;
  outline-offset: 3px;
}
button:disabled {
  opacity: 0.5;
  cursor: default;
}
.project-instructions {
  color: #8d9daf;
}
.project-comment {
  color: #85d6b3;
  margin-bottom: 0;
}
@media (max-width: 600px) {
  .project-problem {
    padding: 10px;
  }
  text {
    font-size: 14px;
  }
}
</style>
