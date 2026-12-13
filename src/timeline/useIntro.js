import { computed, onBeforeUnmount, ref } from "vue";
import { INTRO_DURATION } from "./graph.js";
import {
  TERMINAL_DURATION,
  DARK_HANDOFF_DURATION,
  LAYOUT_DURATION,
  INTRO_STORAGE_KEY,
} from "./intro.js";

// Own the playback clock; the page supplies only the actions that affect its viewport.
export function useIntro({ reducedMotion, onReplay, onStart, onProgress }) {
  const terminalVisible = ref(false);
  const terminalElapsed = ref(0);
  const progress = ref(0);
  const playing = ref(false);
  const introPhase = ref("terminal");
  const layoutVisible = computed(
    () => introPhase.value === "layout" || introPhase.value === "ready",
  );
  let frame;
  function completeIntro() {
    cancelAnimationFrame(frame);
    terminalVisible.value = false;
    progress.value = 1;
    playing.value = false;
    introPhase.value = "ready";
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, "seen");
    } catch {
      /* Optional storage. */
    }
  }
  function playIntro() {
    onReplay();
    cancelAnimationFrame(frame);
    if (reducedMotion.value) {
      completeIntro();
      return;
    }
    onStart();
    progress.value = 0;
    playing.value = true;
    introPhase.value = "terminal";
    terminalElapsed.value = 0;
    terminalVisible.value = true;
    const start = performance.now();
    const tick = (now) => {
      const elapsed = now - start;
      if (elapsed < TERMINAL_DURATION) {
        terminalElapsed.value = elapsed;
        frame = requestAnimationFrame(tick);
        return;
      }
      terminalVisible.value = false;
      const graphElapsed = Math.max(
        0,
        elapsed - TERMINAL_DURATION - DARK_HANDOFF_DURATION,
      );
      progress.value = Math.min(1, graphElapsed / INTRO_DURATION);
      introPhase.value = progress.value < 1 ? "graph" : "layout";
      onProgress(progress.value);
      if (graphElapsed < INTRO_DURATION + LAYOUT_DURATION)
        frame = requestAnimationFrame(tick);
      else completeIntro();
    };
    frame = requestAnimationFrame(tick);
  }
  onBeforeUnmount(() => cancelAnimationFrame(frame));
  return {
    terminalVisible,
    terminalElapsed,
    progress,
    playing,
    introPhase,
    layoutVisible,
    completeIntro,
    playIntro,
  };
}
