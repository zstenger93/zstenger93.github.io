<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { OnyxButton } from "sit-onyx";
import PortfolioTerminal from "./components/PortfolioTerminal.vue";
import CommitDetails from "./components/CommitDetails.vue";
import CompactLog from "./components/CompactLog.vue";
import TechnologyBadges from "./components/TechnologyBadges.vue";
import { technologiesFor } from "./timeline/technologies.js";
import AboutCommit from "./components/AboutCommit.vue";
import { commitURL, linkedCommit } from "./timeline/links.js";
import { placeLabels, sampleRails } from "./timeline/layout.js";
import { watch } from "vue";
import { useHeartbeat } from "./timeline/useHeartbeat.js";
import {
  branches,
  branchById,
  branchPath,
  branchSegments,
  segmentPath,
  branchQuips,
  commits,
  GRAPH_HEIGHT,
  GRAPH_END,
  NATURAL_GRAPH_WIDTH,
  GRAPH_WIDTH,
  INTRO_DURATION,
  mergePath,
  merges,
  revealAt,
  years,
} from "./timeline/data.js";

import {
  DARK_HANDOFF_DURATION,
  INTRO_STORAGE_KEY,
  LAYOUT_DURATION,
  TERMINAL_DURATION,
  TERMINAL_OUTPUT,
  typedCommand,
} from "./timeline/intro.js";

const renderedRails = branches.flatMap((branch) =>
  branchSegments(branch).map((segment, index) => ({
    key: `${branch.id}-${index}`,
    branch,
    path: segmentPath(branch, segment),
    paused: Boolean(segment.paused),
  })),
);
const terminalDialog = ref(null);
const terminalVisible = ref(false);
const terminalElapsed = ref(0);
const commandText = computed(() => typedCommand(terminalElapsed.value));
const outputLines = computed(() =>
  TERMINAL_OUTPUT.filter((line) => terminalElapsed.value >= line.at),
);
const panel = ref(null);
const panelSize = ref({ width: 1200, height: 600 });
const panelDividers = ref([]);
const signalsEnabled = ref(true);
const commandTerminalOpen = ref(false);
const personality = ref(null);
const mergeReaction = ref(null);
let personalityTimer, mergeTimer, terminalReturnFocus;
let reactionSequence = 0;
const compactLog = ref(null);
const screenQuery = window.matchMedia("(max-width: 700px)");
const smallScreen = ref(screenQuery.matches);
let savedView = null;
try {
  const stored = localStorage.getItem("zsolt-life-view");
  if (stored === "log" || stored === "graph") savedView = stored;
} catch {
  /* Optional storage. */
}
const viewPreference = ref(savedView);
const timelineView = computed(
  () => viewPreference.value ?? (smallScreen.value ? "log" : "graph"),
);
function onScreenChange() {
  smallScreen.value = screenQuery.matches;
}
function setTimelineView(view) {
  const anchor =
    pinned.value ??
    (timelineView.value === "log" ? compactLog.value?.anchorId() : null);
  if (playing.value) completeIntro();
  hovered.value = null;
  viewPreference.value = view;
  try {
    localStorage.setItem("zsolt-life-view", view);
  } catch {
    /* Optional storage. */
  }
  nextTick(() => {
    scheduleLabels();
    measurePanel();
    const commit = commits.find((commit) => commit.id === anchor);
    if (commit) scrollToCommit(commit);
  });
}
const viewport = ref(null);
const stage = ref(null);
const overview = ref(null);
const filter = ref("all");
const jumpYear = ref("");
const zoom = ref(1);
const viewWidth = ref(1200);
const scrollLeft = ref(0);
const scrollTop = ref(0);
const viewHeight = ref(400);
const hovered = ref(null);
const pinned = ref(null);
const previewPosition = ref({ left: 20, top: 20 });
const captionLayouts = ref({});
let labelFrame;
const progress = ref(0);
const playing = ref(false);
const introPhase = ref("terminal");
const layoutVisible = computed(
  () => introPhase.value === "layout" || introPhase.value === "ready",
);
const reducedMotion = ref(false);
const aboutOpen = ref(false);
const activeId = computed(() => pinned.value ?? hovered.value);
const selectedCommit = computed(() =>
  commits.find((commit) => commit.id === pinned.value),
);
const permalink = computed(() => commitURL(pinned.value, window.location.href));
function writeSelectionURL(id) {
  const url = commitURL(id, window.location.href);
  if (url !== window.location.href) window.history.pushState(null, "", url);
}
function openCommit(commit, { updateURL = true } = {}) {
  if (!branchVisible(commit.branch)) filter.value = commit.branch;
  pinned.value = commit.id;
  hovered.value = null;
  if (updateURL) writeSelectionURL(commit.id);
  traceHistory(commit);
  reactToCommit(commit, true);
  nextTick(() => scrollToCommit(commit));
}
function restoreSelectionURL() {
  const commit = linkedCommit(window.location.href);
  if (commit) {
    if (playing.value) completeIntro();
    openCommit(commit, { updateURL: false });
  } else closePreview({ updateURL: false });
}
const activeCommit = computed(() =>
  commits.find((commit) => commit.id === activeId.value),
);
const graphWidth = computed(
  () => Math.max(viewWidth.value, NATURAL_GRAPH_WIDTH) * zoom.value,
);
const graphHeight = computed(
  () => Math.max(viewHeight.value, 720) * zoom.value,
);
const heightRatio = computed(() =>
  Math.min(1, viewHeight.value / graphHeight.value),
);
const overviewTop = computed(() => (scrollTop.value / graphHeight.value) * 100);
const viewRatio = computed(() =>
  Math.min(1, viewWidth.value / graphWidth.value),
);
const overviewLeft = computed(
  () => (scrollLeft.value / graphWidth.value) * 100,
);
const visibleCount = computed(
  () => commits.filter((commit) => branchVisible(commit.branch)).length,
);
const currentYear = computed(() => {
  const x =
    ((scrollLeft.value + viewWidth.value / 2) / graphWidth.value) * GRAPH_WIDTH;
  return [...years].reverse().find((item) => item.x <= x)?.year ?? 1993;
});
const currentBranch = computed(() =>
  activeCommit.value ? branchById(activeCommit.value.branch) : null,
);
const heartbeatEnabled = computed(
  () =>
    introPhase.value === "ready" &&
    signalsEnabled.value &&
    !reducedMotion.value,
);
const {
  network: heartbeatNetwork,
  pulses: heartPulses,
  ancestryEdges,
  direction: heartDirection,
  tracing: heartTracing,
  lit: heartLit,
  traceHistory,
  clearHistory,
} = useHeartbeat(heartbeatEnabled, onHeartArrive);
function mergeColors(commit) {
  return [
    ...(commit.merges ?? []).map((id) => branchById(id).color),
    branchById(commit.branch).color,
  ].join(", ");
}
function activateMerge(commit) {
  clearTimeout(mergeTimer);
  mergeReaction.value = { id: commit.id, key: ++reactionSequence };
  mergeTimer = setTimeout(() => {
    mergeReaction.value = null;
  }, 1200);
}
function reactToCommit(commit, force = false) {
  if (commit.merges) activateMerge(commit);
  if (reducedMotion.value || (!force && personality.value?.id === commit.id))
    return;
  clearTimeout(personalityTimer);
  personality.value = {
    id: commit.id,
    key: ++reactionSequence,
    branch: commit.branch,
  };
  personalityTimer = setTimeout(() => {
    personality.value = null;
  }, 1250);
}
function onHeartArrive(node) {
  const merge = commits.find(
    (commit) => node.commits.includes(commit.id) && commit.merges,
  );
  if (merge) activateMerge(merge);
}
function openCommandTerminal() {
  if (commandTerminalOpen.value) {
    document.getElementById("shell-command")?.focus();
    return;
  }
  if (playing.value || aboutOpen.value) return;
  terminalReturnFocus = document.activeElement;
  commandTerminalOpen.value = true;
}
function closeCommandTerminal() {
  commandTerminalOpen.value = false;
  nextTick(() => {
    const target =
      terminalReturnFocus?.isConnected &&
      !terminalReturnFocus.closest("[inert]")
        ? terminalReturnFocus
        : document.querySelector(".terminal-launch");
    target?.focus({ preventScroll: true });
  });
}
function terminalShortcut(event) {
  if (
    (event.ctrlKey || event.metaKey) &&
    event.key.toLowerCase() === "k" &&
    !playing.value &&
    !aboutOpen.value
  ) {
    event.preventDefault();
    if (commandTerminalOpen.value) closeCommandTerminal();
    else openCommandTerminal();
  }
}
function navigateFromTerminal(id) {
  const commit = commits.find((commit) => commit.id === id);
  if (!commit) return;
  filter.value = commit.branch;
  terminalReturnFocus =
    stage.value?.querySelector(`[data-commit="${commit.id}"]`) ??
    terminalReturnFocus;
  openCommit(commit);
}
let animationFrame;
let hoverTimer;
let previewFrame;
let resizeObserver;
let motionQuery;
let overviewDragging = false;
let overviewPointerOffset = 0;
let overviewPointerOffsetY = 0;
let initialPositionSet = false;
let previousFocus;
let touchInput = false;

function branchVisible(id) {
  return filter.value === "all" || filter.value === id;
}
function commitVisible(commit) {
  return progress.value * INTRO_DURATION >= revealAt(commit.x);
}
function eventStyle(commit) {
  return {
    left: `${(commit.x / GRAPH_WIDTH) * 100}%`,
    top: `${(branchById(commit.branch).y / GRAPH_HEIGHT) * 100}%`,
    "--branch-color": branchById(commit.branch).color,
  };
}
function captionStyle(commit) {
  const layout = captionLayouts.value[commit.id];
  if (!layout) return {};
  return {
    left: `${layout.left - (commit.x / GRAPH_WIDTH) * graphWidth.value + 17}px`,
    top: `${layout.top - (branchById(commit.branch).y / GRAPH_HEIGHT) * graphHeight.value + 17}px`,
    bottom: "auto",
    right: "auto",
    textAlign: "left",
  };
}
function scheduleLabels() {
  cancelAnimationFrame(labelFrame);
  labelFrame = requestAnimationFrame(() => {
    if (!stage.value) return;
    const scaleX = graphWidth.value / GRAPH_WIDTH,
      scaleY = graphHeight.value / GRAPH_HEIGHT;
    const items = commits
      .filter((commit) => commit.showLabel !== false)
      .map((commit) => {
        const caption = stage.value.querySelector(
          `[data-commit="${commit.id}"] .commit-caption`,
        );
        if (!caption) return null;
        return {
          id: commit.id,
          anchor: {
            x: commit.x * scaleX,
            y: branchById(commit.branch).y * scaleY,
          },
          width: caption.offsetWidth,
          height: caption.offsetHeight,
          below: commit.below || commit.branch === "athlete",
          placement: commit.tag === "HEAD" ? "right" : undefined,
          priority:
            commit.tag === "HEAD"
              ? 11
              : commit.tag === "origin"
                ? 10
                : commit.branch === "life"
                  ? 8
                  : 5,
        };
      })
      .filter(Boolean);
    const nodes = commits.map((commit) => ({
      x: commit.x * scaleX,
      y: branchById(commit.branch).y * scaleY,
    }));
    captionLayouts.value = placeLabels(
      items,
      sampleRails(heartbeatNetwork.edges, scaleX, scaleY),
      nodes,
      graphWidth.value,
      graphHeight.value,
    );
  });
}
watch([graphWidth, graphHeight], () => nextTick(scheduleLabels));
function closeTerminal() {
  terminalDialog.value?.close();
  terminalVisible.value = false;
}
function completeIntro() {
  cancelAnimationFrame(animationFrame);
  closeTerminal();
  progress.value = 1;
  playing.value = false;
  introPhase.value = "ready";
  try {
    sessionStorage.setItem(INTRO_STORAGE_KEY, "seen");
  } catch {
    /* Storage is optional. */
  }
}
function playIntro() {
  commandTerminalOpen.value = false;
  clearHistory();
  cancelAnimationFrame(animationFrame);
  if (pinned.value) writeSelectionURL(null);
  pinned.value = null;
  hovered.value = null;
  if (reducedMotion.value) {
    completeIntro();
    return;
  }
  filter.value = "all";
  zoom.value = 1;
  viewport.value?.scrollTo({ left: 0 });
  progress.value = 0;
  playing.value = true;
  introPhase.value = "terminal";
  terminalElapsed.value = 0;
  terminalVisible.value = true;
  nextTick(() => terminalDialog.value?.showModal());
  const start = performance.now();
  const tick = (now) => {
    const elapsed = now - start;
    if (elapsed < TERMINAL_DURATION) {
      terminalElapsed.value = elapsed;
      animationFrame = requestAnimationFrame(tick);
      return;
    }
    if (terminalVisible.value) closeTerminal();
    const graphElapsed = Math.max(
      0,
      elapsed - TERMINAL_DURATION - DARK_HANDOFF_DURATION,
    );
    progress.value = Math.min(1, graphElapsed / INTRO_DURATION);
    introPhase.value = progress.value < 1 ? "graph" : "layout";
    // Follow the drawn history, then let the surrounding layout settle around it.
    if (
      progress.value < 1 &&
      viewport.value &&
      graphWidth.value > viewWidth.value
    ) {
      const head = progress.value * graphWidth.value;
      viewport.value.scrollLeft = Math.max(0, head - viewWidth.value * 0.8);
    }
    if (graphElapsed < INTRO_DURATION + LAYOUT_DURATION) {
      animationFrame = requestAnimationFrame(tick);
    } else {
      completeIntro();
    }
  };
  animationFrame = requestAnimationFrame(tick);
}
function updatePreview() {
  cancelAnimationFrame(previewFrame);
  previewFrame = requestAnimationFrame(() => {
    if (!activeId.value || !stage.value) return;
    const node = stage.value.querySelector(`[data-commit="${activeId.value}"]`);
    if (!node) return;
    const anchor = node.getBoundingClientRect();
    const bounds = stage.value.getBoundingClientRect();
    const card = stage.value.querySelector(".commit-preview");
    const cardWidth = card?.offsetWidth ?? Math.min(350, bounds.width - 24);
    const cardHeight = card?.offsetHeight ?? 270;
    let left = anchor.left - bounds.left + 24;
    if (left + cardWidth > bounds.width - 12)
      left = anchor.left - bounds.left - cardWidth - 16;
    let top = anchor.top - bounds.top + 28;
    if (top + cardHeight > bounds.height - 12)
      top = anchor.top - bounds.top - cardHeight - 22;
    previewPosition.value = {
      left: Math.max(12, Math.min(left, bounds.width - cardWidth - 12)),
      top: Math.max(12, Math.min(top, bounds.height - cardHeight - 12)),
    };
  });
}
function pointerIntent(event) {
  touchInput = event.pointerType === "touch";
}
function keyboardIntent() {
  touchInput = false;
}
function hoverCommit(event, commit) {
  if (event.pointerType !== "touch") showPreview(commit);
}
function focusCommit(commit) {
  if (!touchInput) showPreview(commit);
}
function showPreview(commit) {
  if (pinned.value) return;
  reactToCommit(commit);
  clearTimeout(hoverTimer);
  hovered.value = commit.id;
  nextTick(updatePreview);
}
function keepPreview() {
  clearTimeout(hoverTimer);
}
function leavePreview() {
  hoverTimer = setTimeout(() => {
    hovered.value = null;
    nextTick(updatePreview);
  }, 160);
}
function tracePreview(commit) {
  openCommit(commit);
}
function replayHistory(commit) {
  traceHistory(commit);
  reactToCommit(commit, true);
}
function toggleCommit(commit) {
  if (pinned.value === commit.id) closePreview();
  else openCommit(commit);
}
function closePreview({ updateURL = true } = {}) {
  clearHistory();
  clearTimeout(hoverTimer);
  const id = activeId.value;
  if (pinned.value && updateURL) writeSelectionURL(null);
  pinned.value = null;
  hovered.value = null;
  const node = stage.value?.querySelector(`[data-commit="${id}"]`);
  if (timelineView.value === "log") compactLog.value?.focusCommit(id);
  else node?.focus({ preventScroll: true });
  // Focus normally previews a node; an explicit dismissal must keep it closed.
  hovered.value = null;
}
function onScroll() {
  scrollTop.value = viewport.value?.scrollTop ?? 0;
  scrollLeft.value = viewport.value?.scrollLeft ?? 0;
  updatePreview();
}
function changeZoom(delta) {
  if (playing.value) completeIntro();
  const center = (scrollLeft.value + viewWidth.value / 2) / graphWidth.value;
  const centerY = (scrollTop.value + viewHeight.value / 2) / graphHeight.value;
  zoom.value = Math.max(0.75, Math.min(2.5, +(zoom.value + delta).toFixed(2)));
  nextTick(() => {
    viewport.value.scrollLeft = center * graphWidth.value - viewWidth.value / 2;
    viewport.value.scrollTop =
      centerY * graphHeight.value - viewHeight.value / 2;
    onScroll();
  });
}
function resetView() {
  if (playing.value) completeIntro();
  if (timelineView.value === "log") {
    compactLog.value?.reset();
    return;
  }
  zoom.value = 1;
  viewport.value?.scrollTo({
    left: 0,
    behavior: reducedMotion.value ? "instant" : "smooth",
  });
}
function changeFilter(value) {
  if (playing.value) completeIntro();
  filter.value = value;
  if (pinned.value) writeSelectionURL(null);
  clearHistory();
  pinned.value = null;
  hovered.value = null;
  if (value !== "all" && timelineView.value === "graph") {
    const first = commits.find((commit) => commit.branch === value);
    if (first) scrollToCommit(first);
  }
}
function scrollToCommit(commit) {
  if (!commit) return;
  if (timelineView.value === "log") {
    compactLog.value?.locate(commit.id);
    return;
  }
  viewport.value?.scrollTo({
    left: (commit.x / GRAPH_WIDTH) * graphWidth.value - viewWidth.value / 2,
    top:
      (branchById(commit.branch).y / GRAPH_HEIGHT) * graphHeight.value -
      viewHeight.value / 2,
    behavior: reducedMotion.value ? "instant" : "smooth",
  });
}
function scrollToX(x) {
  viewport.value?.scrollTo({
    left: (x / GRAPH_WIDTH) * graphWidth.value - viewWidth.value / 2,
    behavior: reducedMotion.value ? "instant" : "smooth",
  });
}
function jumpToYear() {
  if (!jumpYear.value) return;
  if (playing.value) completeIntro();
  const target = years.find((item) => item.year === Number(jumpYear.value));
  if (timelineView.value === "log")
    compactLog.value?.jumpToYear(Number(jumpYear.value));
  else if (target) scrollToX(target.x);
  jumpYear.value = "";
}
function pan(direction) {
  if (playing.value) completeIntro();
  viewport.value?.scrollBy({
    left: direction * viewWidth.value * 0.65,
    behavior: reducedMotion.value ? "instant" : "smooth",
  });
}
function onGraphKey(event) {
  if (event.key === "Escape") closePreview();
  if (event.target !== viewport.value) return;
  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    event.preventDefault();
    pan(event.key === "ArrowRight" ? 1 : -1);
  }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    if (playing.value) completeIntro();
    viewport.value.scrollBy({
      top: (event.key === "ArrowDown" ? 1 : -1) * viewHeight.value * 0.6,
      behavior: reducedMotion.value ? "instant" : "smooth",
    });
  }
  if (event.key === "Home") {
    event.preventDefault();
    if (playing.value) completeIntro();
    scrollToX(0);
  }
  if (event.key === "End") {
    event.preventDefault();
    completeIntro();
    scrollToX(GRAPH_END);
  }
}
function overviewMove(event) {
  if (!overviewDragging || !overview.value) return;
  const bounds = overview.value.getBoundingClientRect();
  const ratio =
    (event.clientX - bounds.left) / bounds.width - overviewPointerOffset;
  viewport.value.scrollLeft = ratio * graphWidth.value;
  viewport.value.scrollTop =
    ((event.clientY - bounds.top) / bounds.height - overviewPointerOffsetY) *
    graphHeight.value;
}
function overviewDown(event) {
  if (event.button !== 0) return;
  if (playing.value) completeIntro();
  const bounds = overview.value.getBoundingClientRect();
  const ratio = (event.clientX - bounds.left) / bounds.width;
  const left = scrollLeft.value / graphWidth.value;
  overviewPointerOffset =
    ratio >= left && ratio <= left + viewRatio.value
      ? ratio - left
      : viewRatio.value / 2;
  const ratioY = (event.clientY - bounds.top) / bounds.height;
  const top = scrollTop.value / graphHeight.value;
  overviewPointerOffsetY =
    ratioY >= top && ratioY <= top + heightRatio.value
      ? ratioY - top
      : heightRatio.value / 2;
  overviewDragging = true;
  overview.value.setPointerCapture(event.pointerId);
  overviewMove(event);
}
function overviewUp() {
  overviewDragging = false;
}
function setOverview(event) {
  if (playing.value) completeIntro();
  viewport.value.scrollLeft =
    (Number(event.target.value) / 100) * (graphWidth.value - viewWidth.value);
}
function motionChanged(event) {
  reducedMotion.value = event.matches;
  if (event.matches) completeIntro();
}
function openAbout() {
  previousFocus = document.activeElement;
  aboutOpen.value = true;
  nextTick(() => document.getElementById("about-dialog")?.showModal());
}
function closeAbout() {
  document.getElementById("about-dialog")?.close();
  aboutOpen.value = false;
  previousFocus?.focus();
}
function measurePanel() {
  if (!panel.value) return;
  const bounds = panel.value.getBoundingClientRect();
  panelSize.value = { width: bounds.width, height: bounds.height };
  panelDividers.value = [
    [".graph-toolbar", "bottom"],
    [".graph-legend", "bottom"],
    [".timeline-navigation", "top"],
    [".graph-status", "top"],
  ].flatMap(([selector, edge]) => {
    const node = panel.value.querySelector(selector);
    return node?.getClientRects().length
      ? [node.getBoundingClientRect()[edge] - bounds.top]
      : [];
  });
}
onMounted(() => {
  document.addEventListener("keydown", terminalShortcut);
  window.addEventListener("popstate", restoreSelectionURL);
  screenQuery.addEventListener("change", onScreenChange);
  motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  reducedMotion.value = motionQuery.matches;
  motionQuery.addEventListener("change", motionChanged);
  resizeObserver = new ResizeObserver(() => {
    const resized =
      viewWidth.value !== viewport.value?.clientWidth ||
      viewHeight.value !== viewport.value?.clientHeight;
    viewWidth.value = viewport.value?.clientWidth ?? 1200;
    viewHeight.value = viewport.value?.clientHeight ?? 400;
    measurePanel();
    scheduleLabels();
    if (!initialPositionSet) {
      initialPositionSet = true;
      nextTick(() => {
        viewport.value.scrollTop =
          (branchById("life").y / GRAPH_HEIGHT) * graphHeight.value -
          viewHeight.value / 2;
        onScroll();
      });
    }
    if (resized && selectedCommit.value)
      nextTick(() => scrollToCommit(selectedCommit.value));
    onScroll();
  });
  resizeObserver.observe(viewport.value);
  resizeObserver.observe(panel.value);
  document.fonts?.ready.then(scheduleLabels);
  document.fonts?.addEventListener("loadingdone", scheduleLabels);
  let seen = false;
  try {
    seen = sessionStorage.getItem(INTRO_STORAGE_KEY) === "seen";
  } catch {
    /* Storage is optional. */
  }
  const initialCommit = linkedCommit(window.location.href);
  if (initialCommit) {
    initialPositionSet = true;
    completeIntro();
    nextTick(() => openCommit(initialCommit, { updateURL: false }));
  } else if (seen || reducedMotion.value) completeIntro();
  else playIntro();
});
onBeforeUnmount(() => {
  document.removeEventListener("keydown", terminalShortcut);
  window.removeEventListener("popstate", restoreSelectionURL);
  screenQuery.removeEventListener("change", onScreenChange);
  clearTimeout(personalityTimer);
  clearTimeout(mergeTimer);
  cancelAnimationFrame(labelFrame);
  document.fonts?.removeEventListener("loadingdone", scheduleLabels);
  cancelAnimationFrame(animationFrame);
  cancelAnimationFrame(previewFrame);
  clearTimeout(hoverTimer);
  resizeObserver?.disconnect();
  motionQuery?.removeEventListener("change", motionChanged);
});
</script>

<template>
  <KeepAlive>
    <PortfolioTerminal
      v-if="commandTerminalOpen"
      :branch="filter"
      @close="closeCommandTerminal"
      @checkout="changeFilter"
      @navigate="navigateFromTerminal"
    />
  </KeepAlive>
  <div v-if="playing && !terminalVisible" class="intro-controls">
    <span role="status">{{
      introPhase === "layout"
        ? "Bringing it all together"
        : "Drawing a life in branches"
    }}</span>
    <OnyxButton
      label="Skip intro"
      mode="plain"
      color="neutral"
      @click="completeIntro"
    />
  </div>
  <dialog
    v-if="terminalVisible"
    ref="terminalDialog"
    class="terminal-intro"
    :class="{ 'terminal-leaving': terminalElapsed >= TERMINAL_DURATION - 500 }"
    aria-labelledby="terminal-title"
    @cancel.prevent="completeIntro"
  >
    <div class="terminal-scene">
      <p class="terminal-kicker">EVERY STORY STARTS WITH A FIRST COMMIT.</p>
      <div class="terminal-window">
        <div class="terminal-titlebar">
          <span class="terminal-lights" aria-hidden="true"><i></i><i></i><i></i></span>
          <h2 id="terminal-title">Pushing a life in branches</h2>
          <span class="terminal-shell-name" aria-hidden="true">zsh</span>
        </div>
        <div class="terminal-body" aria-hidden="true">
          <div class="terminal-prompt">
            <span>zsolt@earth</span><span class="terminal-directory">~/life</span><span class="terminal-branch">(life)</span>
          </div>
          <div class="terminal-command">
            <span class="prompt-chevron">❯</span><span class="typed-command">{{ commandText }}</span><span v-if="terminalElapsed < 1850" class="terminal-caret"></span>
          </div>
          <div class="terminal-output">
            <div
              v-for="line in outputLines"
              :key="line.at"
              :class="{ 'terminal-success': line.success }"
            >
              {{ line.text }}
            </div>
          </div>
          <div v-if="terminalElapsed >= 3550" class="terminal-finish">
            <span class="prompt-chevron">❯</span><span class="terminal-caret"></span>
          </div>
        </div>
        <p class="sr-only">
          An animated Git push introduces the life timeline. Skip the
          introduction to explore immediately.
        </p>
        <div
          class="terminal-progress"
          :style="{ width: `${(terminalElapsed / TERMINAL_DURATION) * 100}%` }"
          aria-hidden="true"
        ></div>
      </div>
      <div class="terminal-bottom">
        <span>1993 <span class="terminal-year-line"></span> the beginning</span><OnyxButton
          label="Skip introduction"
          mode="plain"
          color="neutral"
          @click="completeIntro"
        />
      </div>
    </div>
  </dialog>
  <div
    class="portfolio-shell"
    :data-intro-phase="introPhase"
    @pointerdown.capture="pointerIntent"
    @keydown.capture="keyboardIntent"
  >
    <a class="skip-link" href="#life-graph">Skip to life graph</a>
    <header class="site-header intro-chrome" style="--reveal-order: 2">
      <a
        class="wordmark"
        href="#"
        aria-label="Zsolt Stenger, return to timeline beginning"
        @click.prevent="resetView"
      >
        <svg
          class="brand-symbol"
          width="27"
          height="30"
          viewBox="0 0 27 30"
          aria-hidden="true"
        >
          <path
            d="M7 24V6m0 14c0-11 13-4 13-14"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
          />
          <circle cx="7" cy="6" r="3" />
          <circle cx="7" cy="24" r="3" />
          <circle cx="20" cy="6" r="3" />
        </svg>
        <span>Zsolt Stenger<span class="wordmark-period">.</span></span>
      </a>
      <nav aria-label="Main navigation" class="main-navigation">
        <button
          type="button"
          class="terminal-launch"
          aria-label="Open terminal"
          title="Open life shell (Ctrl/Cmd+K)"
          :aria-expanded="commandTerminalOpen"
          @click="openCommandTerminal"
        >
          &gt;_
        </button>
        <a class="active" href="#life-graph" aria-current="page">Life graph</a>
        <button type="button" @click="openAbout">About me</button>
        <a
          href="https://github.com/zstenger93"
          target="_blank"
          rel="noopener noreferrer"
        >GitHub <span aria-hidden="true">↗</span></a>
        <a
          class="contact-link"
          href="https://www.linkedin.com/in/zstenger/"
          target="_blank"
          rel="noopener noreferrer"
        >Let’s connect <span aria-hidden="true">↗</span></a>
      </nav>
    </header>

    <main>
      <section
        class="introduction intro-chrome"
        style="--reveal-order: 3"
        aria-labelledby="page-title"
      >
        <div>
          <div class="eyebrow">
            <span class="tiny-branch" aria-hidden="true">⌘</span> A PERSONAL
            COMMIT HISTORY
          </div>
          <h1 id="page-title">A life in <span>branches.</span></h1>
        </div>
        <div class="intro-note">
          <span class="note-line" aria-hidden="true"></span>
          <p>
            Made by hand. Built with code.<br /><span>And everything in between.</span>
          </p>
        </div>
      </section>

      <section
        id="life-graph"
        ref="panel"
        class="graph-panel"
        aria-label="Interactive life timeline"
      >
        <svg
          class="panel-drawing"
          :viewBox="`0 0 ${panelSize.width} ${panelSize.height}`"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <rect
            class="frame-stroke"
            x="0.5"
            y="0.5"
            :width="Math.max(0, panelSize.width - 1)"
            :height="Math.max(0, panelSize.height - 1)"
            rx="11"
            pathLength="1"
          />
          <rect
            class="frame-pencil"
            x="0.5"
            y="0.5"
            :width="Math.max(0, panelSize.width - 1)"
            :height="Math.max(0, panelSize.height - 1)"
            rx="11"
            pathLength="1"
          />
          <path
            v-for="(y, index) in panelDividers"
            :key="index"
            class="divider-stroke"
            :d="`M 1 ${y} H ${panelSize.width - 1}`"
            pathLength="1"
            :style="{ '--draw-delay': `${250 + index * 130}ms` }"
          />
        </svg>
        <div class="graph-toolbar intro-chrome" style="--reveal-order: 0">
          <div class="repository-label">
            <svg width="17" height="19" viewBox="0 0 17 19" aria-hidden="true">
              <path
                d="M4 3v13m0-7c0 5 9 5 9 0V3"
                fill="none"
                stroke="currentColor"
                stroke-width="1.4"
              />
              <circle cx="4" cy="3" r="2" />
              <circle cx="4" cy="16" r="2" />
              <circle cx="13" cy="3" r="2" />
            </svg>
            <span>zsolt <span class="repo-divider">/</span>
              <strong>life</strong></span>
            <span class="master-badge">master</span>
          </div>
          <div
            class="timeline-view-switch"
            role="group"
            aria-label="Timeline view"
          >
            <button
              type="button"
              :aria-pressed="timelineView === 'log'"
              @click="setTimelineView('log')"
            >
              Log
            </button>
            <button
              type="button"
              :aria-pressed="timelineView === 'graph'"
              @click="setTimelineView('graph')"
            >
              Graph
            </button>
          </div>
          <div class="toolbar-actions">
            <div class="select-control">
              <label class="sr-only" for="branch-filter">Filter branches</label><select
                id="branch-filter"
                :value="filter"
                @change="changeFilter($event.target.value)"
              >
                <option value="all">All branches</option>
                <option
                  v-for="branch in branches"
                  :key="branch.id"
                  :value="branch.id"
                >
                  {{ branch.name }}
                </option>
              </select><span aria-hidden="true">⌄</span>
            </div>
            <div class="select-control year-select">
              <label class="sr-only" for="year-jump">Jump to year</label><select id="year-jump" v-model="jumpYear" @change="jumpToYear">
                <option value="">Jump to year</option>
                <option
                  v-for="year in years"
                  :key="year.year"
                  :value="year.year"
                >
                  {{ year.year }}
                </option>
              </select><span aria-hidden="true">⌄</span>
            </div>
            <div class="toolbar-divider"></div>
            <OnyxButton
              v-if="playing"
              :inert="true"
              label="Skip intro"
              mode="plain"
              color="neutral"
              density="compact"
              @click="completeIntro"
            />
            <OnyxButton
              v-else
              label="Replay intro"
              mode="plain"
              color="neutral"
              density="compact"
              @click="playIntro"
            />
          </div>
        </div>

        <div
          class="graph-legend intro-chrome"
          style="--reveal-order: 1"
          aria-label="Timeline branches"
        >
          <button
            v-for="(branch, index) in branches"
            :key="branch.id"
            type="button"
            :style="{ '--branch-color': branch.color, '--piece-order': index }"
            :class="{
              muted: !branchVisible(branch.id),
              selected: filter === branch.id,
            }"
            :aria-pressed="filter === branch.id"
            @click="changeFilter(filter === branch.id ? 'all' : branch.id)"
          >
            <span class="legend-rail" aria-hidden="true"></span>{{ branch.name
            }}<span v-if="branch.id === 'life'" class="legend-master">master</span>
          </button>
        </div>

        <div
          ref="stage"
          class="graph-stage"
          :class="{
            'has-details': pinned,
            'is-playing': playing,
            'is-log-view': timelineView === 'log',
          }"
          @keydown.esc="closePreview"
        >
          <CompactLog
            v-if="timelineView === 'log'"
            ref="compactLog"
            :network="heartbeatNetwork"
            :commits="commits"
            :filter="filter"
            :selected="pinned"
            :ancestry="ancestryEdges"
            :pulses="heartPulses"
            :progress="progress"
            :playing="playing"
            :reduced-motion="reducedMotion"
            :interactive="layoutVisible"
            @select="openCommit"
          />
          <div
            v-show="timelineView === 'graph'"
            class="graph-hint intro-chrome"
            style="--reveal-order: 2"
          >
            <span v-if="playing" class="intro-status"><span class="record-dot"></span> Unfolding the story
              <span class="intro-seconds">{{ ((progress * INTRO_DURATION) / 1000).toFixed(1) }} /
                6.4s</span></span><span v-else><span class="desktop-hint">Scroll to explore <span class="hint-separator">·</span> Click
              to stay a while</span><span class="mobile-hint">Swipe to explore · Tap a commit</span></span>
          </div>
          <div
            ref="viewport"
            :inert="!layoutVisible || timelineView !== 'graph'"
            class="graph-scroll"
            :class="{ 'graph-inactive': timelineView !== 'graph' }"
            role="region"
            tabindex="0"
            aria-label="Life graph, 1993 to 2026. Scroll in either direction or use the arrow keys."
            :aria-busy="playing"
            @scroll.passive="onScroll"
            @keydown="onGraphKey"
            @pointerdown.self="hovered = null"
          >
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
                <defs>
                  <clipPath id="timeline-reveal">
                    <rect
                      x="0"
                      y="0"
                      :width="
                        progress === 1
                          ? GRAPH_WIDTH
                          : 100 + progress * (GRAPH_END - 100)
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
                    :stroke="rail.branch.color"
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
                      class="merge-underlay"
                      vector-effect="non-scaling-stroke"
                    />
                    <path
                      :d="mergePath(merge)"
                      :stroke="branchById(merge.from).color"
                      class="merge-path"
                      vector-effect="non-scaling-stroke"
                    />
                  </g>
                </g>
                <g
                  v-if="ancestryEdges.length"
                  class="ancestry-layer"
                  aria-hidden="true"
                >
                  <path
                    v-for="edge in ancestryEdges"
                    :key="edge.id"
                    :d="edge.path"
                    :stroke="edge.color"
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
                      'branch-dimmed':
                        !branchVisible(pulse.branch) && !heartTracing,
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
                  @pointerenter="hoverCommit($event, commit)"
                  @pointerleave="leavePreview"
                  @focus="focusCommit(commit)"
                  @blur="leavePreview"
                  @click.stop="toggleCommit(commit)"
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
                        [
                          'cabinetmaker',
                          'buildingcarpenter',
                          'workshop',
                        ].includes(commit.branch)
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
                      v-else-if="commit.branch === 'software'"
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
                    :style="captionStyle(commit)"
                  ><span v-if="commit.id === 'hello-world'" class="birth-year">1993</span><span class="commit-title">{{
                    commit.label || commit.title
                  }}</span><span class="commit-date">{{ commit.date }}</span><span v-if="commit.tag === 'HEAD'" class="head-tag">HEAD</span><span v-else-if="commit.merges" class="merge-label">merge commit</span></span>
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
          </div>

          <aside
            v-if="activeCommit && !pinned"
            id="commit-preview"
            class="commit-preview"
            :style="{
              left: `${previewPosition.left}px`,
              top: `${previewPosition.top}px`,
              '--branch-color': currentBranch.color,
            }"
            aria-label="Commit preview"
            @mouseenter="keepPreview"
            @mouseleave="leavePreview"
          >
            <div class="preview-meta">
              <span class="preview-branch"><span></span>{{ currentBranch.name }}</span><button
                type="button"
                class="close-preview"
                aria-label="Close commit preview"
                @click="closePreview"
              >
                ×
              </button>
            </div>
            <p class="preview-event-name">
              {{ activeCommit.title.replaceAll("\n", " ") }}
            </p>
            <h2>{{ activeCommit.subject }}</h2>
            <p class="preview-date">{{ activeCommit.date }}</p>
            <TechnologyBadges
              :items="technologiesFor(activeCommit)"
              :limit="3"
            />
            <p class="preview-summary">{{ activeCommit.summary }}</p>
            <p class="commit-quip">// {{ branchQuips[activeCommit.branch] }}</p>
            <p
              v-if="activeCommit.id === 'japan'"
              class="language-pack"
              role="status"
            >
              {{
                mergeReaction?.id === "japan"
                  ? "Installing language pack: 日本語…"
                  : "Language pack ready: 日本語"
              }}
            </p>
            <button
              type="button"
              class="trace-button"
              @click="tracePreview(activeCommit)"
            >
              {{ heartTracing ? "Tracing parents…" : "Trace history" }}
            </button>
            <div v-if="activeCommit.merges" class="preview-merge">
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                aria-hidden="true"
              >
                <path
                  d="M3 2v10m8-10c0 5-8 3-8 8"
                  stroke="currentColor"
                  fill="none"
                /></svg>{{
                activeCommit.merges.map((id) => branchById(id).name).join(", ")
              }}
              + {{ currentBranch.name }}
            </div>
            <div class="preview-footer">
              <button
                type="button"
                class="open-details"
                @click="tracePreview(activeCommit)"
              >
                Open commit
              </button><span v-if="activeCommit.tag === 'HEAD'" class="head-tag">HEAD</span><span v-else class="preview-event-type">{{
                activeCommit.tag || "commit"
              }}</span>
            </div>
          </aside>
          <CommitDetails
            v-if="selectedCommit"
            :commit="selectedCommit"
            :compact="timelineView === 'log'"
            :permalink="permalink"
            :tracing="heartTracing"
            :language-installing="mergeReaction?.id === 'japan'"
            @close="closePreview"
            @trace="replayHistory(selectedCommit)"
            @locate="scrollToCommit(selectedCommit)"
          />
          <div
            class="reveal-progress"
            :style="{ width: `${progress * 100}%` }"
            :class="{ finished: !playing }"
            aria-hidden="true"
          ></div>
        </div>

        <div
          v-show="timelineView === 'graph'"
          class="timeline-navigation intro-chrome"
          style="--reveal-order: 4"
        >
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
              <path
                v-for="branch in branches"
                :key="branch.id"
                :d="branchPath(branch)"
                :stroke="branch.color"
                fill="none"
                stroke-width="1.4"
                vector-effect="non-scaling-stroke"
                :opacity="branchVisible(branch.id) ? 0.65 : 0.12"
              />
              <path
                v-for="merge in merges"
                :key="merge.id"
                :d="mergePath(merge)"
                :stroke="branchById(merge.from).color"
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
              @click="changeZoom(-0.25)"
            >
              −
            </button><button
              type="button"
              class="zoom-value"
              aria-label="Reset timeline view"
              @click="resetView"
            >
              {{ Math.round(zoom * 100) }}%
            </button><button
              type="button"
              aria-label="Zoom in"
              :disabled="zoom >= 2.5"
              @click="changeZoom(0.25)"
            >
              +
            </button>
          </div>
        </div>
        <div class="graph-status intro-chrome" style="--reveal-order: 5">
          <button
            type="button"
            class="heartbeat-toggle"
            :disabled="reducedMotion"
            :aria-pressed="signalsEnabled && !reducedMotion"
            :aria-label="
              signalsEnabled ? 'Pause heartbeat' : 'Resume heartbeat'
            "
            @click="signalsEnabled = !signalsEnabled"
          >
            <span aria-hidden="true">{{
              signalsEnabled && !reducedMotion ? "◉" : "○"
            }}</span><span>{{
              reducedMotion
                ? "Motion off"
                : signalsEnabled
                  ? "Heartbeat on"
                  : "Heartbeat off"
            }}</span>
          </button>
          <span><span class="status-dot"></span>{{ visibleCount }} commits
            <span class="status-divider">/</span>
            {{
              filter === "all"
                ? `${branches.length} branches`
                : branchById(filter).name
            }}
            <span class="status-divider">/</span> one life</span>
          <div v-show="timelineView === 'graph'" class="pan-controls">
            <button
              type="button"
              aria-label="Pan timeline earlier"
              :disabled="scrollLeft < 2"
              @click="pan(-1)"
            >
              ‹
            </button><span>{{ currentYear }}</span><button
              type="button"
              aria-label="Pan timeline later"
              :disabled="scrollLeft + viewWidth >= graphWidth - 2"
              @click="pan(1)"
            >
              ›
            </button>
          </div>
          <span class="scale-note">{{
                                     timelineView === "log"
                                       ? "Newest first"
                                       : "Chapter-spaced timeline"
                                   }}
            <span class="status-divider">·</span> 1993–2026</span>
        </div>
      </section>
      <footer class="site-footer intro-chrome" style="--reveal-order: 6">
        <p>A few different lives. <span>All of them mine.</span></p>
        <span class="footer-signature">ZS <span>/</span> ALWAYS A WORK IN PROGRESS</span>
      </footer>
    </main>

    <AboutCommit v-if="aboutOpen" @close="closeAbout" />
  </div>
</template>
