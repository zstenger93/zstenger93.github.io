<script setup>
import { onBeforeUnmount, ref, watch } from "vue";

const props = defineProps({ reducedMotion: Boolean });
const phase = ref("idle");
let nextAllowed = 0;
let resolveTimer;
let finishTimer;
function reset() {
  clearTimeout(resolveTimer);
  clearTimeout(finishTimer);
  phase.value = "idle";
}
function trigger() {
  if (props.reducedMotion || document.hidden || Date.now() < nextAllowed)
    return;
  nextAllowed = Date.now() + 16000;
  phase.value = "conflict";
  resolveTimer = setTimeout(() => {
    phase.value = "resolved";
  }, 850);
  finishTimer = setTimeout(reset, 1450);
}
watch(() => props.reducedMotion, reset);
onBeforeUnmount(reset);
</script>

<template>
  <h1 id="page-title" aria-label="A life in branches.">
    <button
      class="conflict-title"
      type="button"
      aria-label="A life in branches. Replay title animation"
      :data-conflict-phase="phase"
      @pointerenter="trigger"
      @focus="trigger"
      @click="trigger"
    >
      A life in
      <span class="title-word">
        <span class="title-original">branches.</span>
        <span
          v-if="phase !== 'idle'"
          class="title-fragments"
          aria-hidden="true"
        >
          <span class="fragment fragment-top">{{
            phase === "conflict" ? "[conflict]" : "branches."
          }}</span>
          <span class="fragment fragment-middle">{{
            phase === "conflict" ? "[conflict]" : "branches."
          }}</span>
          <span class="fragment fragment-bottom">{{
            phase === "conflict" ? "[conflict]" : "branches."
          }}</span>
        </span>
      </span>
    </button>
  </h1>
</template>

<style scoped>
.conflict-title {
  all: unset;
  display: inline-block;
  cursor: pointer;
  border-radius: 3px;
}
.conflict-title:focus-visible {
  outline: 1px solid var(--mint);
  outline-offset: 7px;
}
.title-word {
  position: relative;
  display: inline-block;
  color: var(--mint);
}
.title-fragments {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.fragment {
  position: absolute;
  inset: 0;
  white-space: nowrap;
}
.fragment-top {
  clip-path: inset(0 0 67% -12%);
}
.fragment-middle {
  clip-path: inset(33% -12% 33% -12%);
}
.fragment-bottom {
  clip-path: inset(67% -12% 0 -12%);
}
[data-conflict-phase="conflict"] .title-original,
[data-conflict-phase="resolved"] .title-original {
  visibility: hidden;
}
[data-conflict-phase="conflict"] .fragment {
  font-size: 0.88em;
  animation: conflict-split 850ms ease-out both;
}
[data-conflict-phase="conflict"] .fragment-top {
  --split: -0.07em;
  color: #d6a5b8;
}
[data-conflict-phase="conflict"] .fragment-middle {
  --split: 0.055em;
}
[data-conflict-phase="conflict"] .fragment-bottom {
  --split: -0.025em;
}
[data-conflict-phase="resolved"] .fragment {
  animation: conflict-resolve 600ms ease-out both;
}
[data-conflict-phase="resolved"] .fragment-top {
  --split: -0.07em;
}
[data-conflict-phase="resolved"] .fragment-middle {
  --split: 0.055em;
}
[data-conflict-phase="resolved"] .fragment-bottom {
  --split: -0.025em;
}
@keyframes conflict-split {
  0% {
    transform: translateX(0);
  }
  20%,
  55% {
    transform: translateX(var(--split));
  }
  75%,
  100% {
    transform: translateX(calc(var(--split) * -0.5));
  }
}
@keyframes conflict-resolve {
  from {
    transform: translateX(var(--split));
    opacity: 0.75;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .title-fragments {
    display: none;
  }
  .title-original {
    visibility: visible !important;
  }
  .fragment {
    animation: none !important;
  }
}
</style>
