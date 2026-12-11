import { computed, onBeforeUnmount, ref, watch } from "vue";
import { GRAPH_END } from "./data.js";
import {
  activeEdges,
  ancestorsOf,
  createNetwork,
  HEARTBEAT_REST,
  HEARTBEAT_TRAVEL,
  pointOnEdge,
} from "./network.js";

export function useHeartbeat(enabled, onArrive) {
  const network = createNetwork();
  const position = ref(null);
  const direction = ref("forward");
  const ancestry = ref(null);
  const tracing = ref(false);
  const lit = ref(new Set());
  const request = ref(0);
  let frame,
    reverseStart = null;
  const pulses = computed(() =>
    position.value === null
      ? []
      : activeEdges(
          network,
          position.value,
          tracing.value ? ancestry.value?.edgeIds : null,
        ).map((edge) => ({
          ...edge,
          point: pointOnEdge(
            edge,
            (position.value - edge.x1) / (edge.x2 - edge.x1),
          ),
        })),
  );
  const ancestryEdges = computed(() =>
    ancestry.value
      ? network.edges.filter((edge) => ancestry.value.edgeIds.has(edge.id))
      : [],
  );
  function traceHistory(commit) {
    ancestry.value = ancestorsOf(network, commit.id);
    reverseStart = commit.x;
    request.value++;
  }
  function clearHistory() {
    ancestry.value = null;
    reverseStart = null;
    request.value++;
  }
  const stop = watch(
    [enabled, request],
    ([running]) => {
      cancelAnimationFrame(frame);
      position.value = null;
      lit.value = new Set();
      tracing.value = false;
      if (!running) return;
      const start = performance.now();
      const from = reverseStart;
      const reverseDuration =
        from === null
          ? 0
          : Math.max(
              1200,
              ((from - 100) / (GRAPH_END - 100)) * HEARTBEAT_TRAVEL * 0.7,
            );
      let lastX = from === null ? 99 : from + 0.01;
      let lastCycle = -1;
      const tick = (now) => {
        const elapsed = now - start;
        const reverse = from !== null && elapsed < reverseDuration;
        direction.value = reverse ? "reverse" : "forward";
        tracing.value = reverse;
        const clock = elapsed - reverseDuration;
        const cycle = Math.floor(
          Math.max(0, clock) / (HEARTBEAT_TRAVEL + HEARTBEAT_REST),
        );
        const within = Math.max(0, clock) % (HEARTBEAT_TRAVEL + HEARTBEAT_REST);
        if (!reverse && cycle !== lastCycle) {
          lastX = 99;
          lastCycle = cycle;
        }
        const x = reverse
          ? from - ((from - 100) * elapsed) / reverseDuration
          : within <= HEARTBEAT_TRAVEL
            ? 100 + ((GRAPH_END - 100) * within) / HEARTBEAT_TRAVEL
            : GRAPH_END;
        position.value = x;
        const illuminated = new Set();
        if (x !== null) {
          for (const node of network.nodes.values()) {
            if (reverse && !ancestry.value?.nodeIds.has(node.id)) continue;
            if (Math.abs(node.x - x) < 70)
              node.commits.forEach((id) => illuminated.add(id));
            const crossed = reverse
              ? node.x < lastX && node.x >= x
              : node.x > lastX && node.x <= x;
            if (crossed && node.commits.length) onArrive?.(node);
          }
          lastX = x;
        }
        lit.value = illuminated;
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    },
    { immediate: true },
  );
  onBeforeUnmount(() => {
    stop();
    cancelAnimationFrame(frame);
  });
  return {
    network,
    pulses,
    ancestryEdges,
    direction,
    tracing,
    lit,
    traceHistory,
    clearHistory,
  };
}
