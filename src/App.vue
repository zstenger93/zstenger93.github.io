<script setup>
import CloseIcon from "./components/CloseIcon.vue";
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import PortfolioTerminal from "./components/PortfolioTerminal.vue";
import CommitDetails from "./components/CommitDetails.vue";
import ConflictTitle from "./components/ConflictTitle.vue";
import CompactLog from "./components/CompactLog.vue";
import TimelineGraph from "./components/TimelineGraph.vue";
import TimelineOverview from "./components/TimelineOverview.vue";
import { previewSummary } from "./timeline/previews.js";
import AboutCommit from "./components/AboutCommit.vue";
import { linkedCommit } from "./timeline/links.js";
import { placeLabels, sampleRails } from "./timeline/layout.js";
import { useHeartbeat } from "./timeline/useHeartbeat.js";
import {
  branches,
  branchById,
  commits,
  GRAPH_HEIGHT,
  GRAPH_END,
  NATURAL_GRAPH_WIDTH,
  GRAPH_WIDTH,
  years,
} from "./timeline/data.js";

import { INTRO_STORAGE_KEY } from "./timeline/intro.js";
import { useIntro } from "./timeline/useIntro.js";
import { useCommitSelection } from "./timeline/useCommitSelection.js";
import IntroBackdrop from "./components/IntroBackdrop.vue";
import IntroTerminal from "./components/IntroTerminal.vue";

const commitYears = commits.map((commit) => commit.year);
const firstYear = Math.min(...commitYears);
const lastYear = Math.max(...commitYears);

const panel = ref(null);
const panelSize = ref({ width: 1200, height: 600 });
const panelDividers = ref([]);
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
const filter = ref("all");
const jumpYear = ref("");
const zoom = ref(1);
const viewWidth = ref(1200);
const scrollLeft = ref(0);
const scrollTop = ref(0);
const viewHeight = ref(400);
const previewPosition = ref({ left: 20, top: 20 });
const captionLayouts = ref({});
let labelFrame;
const reducedMotion = ref(false);
const {
  terminalVisible,
  terminalElapsed,
  introElapsed,
  progress,
  playing,
  introPhase,
  layoutVisible,
  completeIntro,
  playIntro,
} = useIntro({
  reducedMotion,
  onReplay() {
    commandTerminalOpen.value = false;
    clearHistory();
    if (pinned.value) writeSelectionURL(null);
    pinned.value = null;
    hovered.value = null;
  },
  onStart() {
    filter.value = "all";
    zoom.value = 1;
    viewport.value?.scrollTo({ left: 0 });
  },
  onProgress(value) {
    if (value < 1 && viewport.value && graphWidth.value > viewWidth.value)
      viewport.value.scrollLeft = Math.max(
        0,
        value * graphWidth.value - viewWidth.value * 0.8,
      );
  },
});
const aboutOpen = ref(false);
const {
  hovered,
  pinned,
  activeId,
  activeCommit,
  selectedCommit,
  permalink,
  openCommit,
  writeSelectionURL,
} = useCommitSelection({
  onSelect(commit) {
    if (!branchVisible(commit.branch)) filter.value = commit.branch;
    traceHistory(commit);
    reactToCommit(commit, true);
    nextTick(() => scrollToCommit(commit));
  },
  beforeRestore() {
    if (playing.value) completeIntro();
  },
  onEmpty() {
    closePreview({ updateURL: false });
  },
});
const graphWidth = computed(
  () => Math.max(viewWidth.value, smallScreen.value ? NATURAL_GRAPH_WIDTH : 5800 * Math.max(1, 450 / Math.max(1, viewHeight.value))) * zoom.value,
);
const graphHeight = computed(
  () => smallScreen.value ? Math.max(viewHeight.value, 720) * zoom.value : viewHeight.value,
);
const visibleCount = computed(
  () => commits.filter((commit) => branchVisible(commit.branch)).length,
);
const currentBranch = computed(() =>
  activeCommit.value ? branchById(activeCommit.value.branch) : null,
);
const heartbeatEnabled = computed(
  () =>
    introPhase.value === "ready" &&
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
  pointerFocusMode();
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
let hoverTimer;
let previewFrame;
let resizeObserver;
let motionQuery;
let initialPositionSet = false;
let previousFocus;
let touchInput = false;

function branchVisible(id) {
  return filter.value === "all" || filter.value === id;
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
          placement: commit.tag === "HEAD" ? "right" : commit.labelPlacement,
          priority: commit.labelPriority ?? (
            commit.tag === "HEAD"
              ? 11
              : commit.tag === "origin"
                ? 10
                : commit.branch === "life"
                  ? 8
                  : 5),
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
function pointerFocusMode() {
  document.documentElement.dataset.focusNavigation = "pointer";
}
function keyboardFocusMode(event) {
  if (
    [
      "Tab",
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "Home",
      "End",
    ].includes(event.key)
  ) {
    document.documentElement.dataset.focusNavigation = "keyboard";
  }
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
function toggleCommit(commit) {
  if (pinned.value === commit.id) closePreview();
  else openCommit(commit);
}
function closePreview({ updateURL = true } = {}) {
  pointerFocusMode();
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
function panOverview({ left, top }) {
  if (left !== undefined) viewport.value.scrollLeft = left;
  if (top !== undefined) viewport.value.scrollTop = top;
}
function motionChanged(event) {
  reducedMotion.value = event.matches;
  if (event.matches) completeIntro();
}
function openAbout(event) {
  // Safari does not focus a clicked button, so take the opener from the event.
  previousFocus = event?.currentTarget ?? document.activeElement;
  aboutOpen.value = true;
  nextTick(() => document.getElementById("about-dialog")?.showModal());
}
function closeAbout() {
  pointerFocusMode();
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
  ].flatMap(([selector, edge]) => {
    const node = panel.value.querySelector(selector);
    // Measure layout positions, excluding the intro's temporary translation.
    return node?.getClientRects().length
      ? [node.offsetTop + (edge === "bottom" ? node.offsetHeight : 0)]
      : [];
  });
}
onMounted(() => {
  pointerFocusMode();
  window.addEventListener("pointerdown", pointerFocusMode, true);
  window.addEventListener("keydown", keyboardFocusMode, true);
  document.addEventListener("keydown", terminalShortcut);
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
  window.removeEventListener("pointerdown", pointerFocusMode, true);
  window.removeEventListener("keydown", keyboardFocusMode, true);
  delete document.documentElement.dataset.focusNavigation;
  document.removeEventListener("keydown", terminalShortcut);
  screenQuery.removeEventListener("change", onScreenChange);
  clearTimeout(personalityTimer);
  clearTimeout(mergeTimer);
  cancelAnimationFrame(labelFrame);
  document.fonts?.removeEventListener("loadingdone", scheduleLabels);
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
    <button type="button" class="button button-plain" @click="completeIntro">
      Skip intro
    </button>
  </div>
  <IntroBackdrop v-if="playing && (terminalVisible || progress < 0.3)" :elapsed="introElapsed" :orientation="timelineView === 'log' ? 'vertical' : 'horizontal'" />
  <IntroTerminal
    v-if="terminalVisible"
    :terminal-elapsed="terminalElapsed"
    @skip="completeIntro"
  />
  <div
    class="portfolio-shell"
    :class="{ 'compact-graph-captions': !smallScreen && viewHeight < 650 }"
    :data-intro-phase="introPhase"
    @pointerdown.capture="pointerIntent"
    @keydown.capture="keyboardIntent"
  >
    <a class="skip-link" href="#life-graph">Skip to life graph</a>
    <header class="site-header intro-chrome" style="--reveal-order: 2">
      <div class="brand">
        <div class="wordmark">
          <button
            type="button"
            class="brand-replay"
            aria-label="Replay intro"
            title="Replay intro"
            @click="playIntro"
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
                pathLength="1"
                fill="none"
                stroke="currentColor"
                stroke-width="1.7"
              />
              <circle cx="7" cy="6" r="3" />
              <circle cx="7" cy="24" r="3" />
              <circle cx="20" cy="6" r="3" />
            </svg>
          </button>
          <a
            href="#"
            aria-label="Zsolt Stenger, return to timeline beginning"
            @click.prevent="resetView"
          >Zsolt Stenger<span class="wordmark-period">.</span></a>
        </div>
        <p class="eyebrow">A PERSONAL COMMIT HISTORY</p>
      </div>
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
        <button type="button" @click="openAbout">About me</button>
        <a
          class="social-link"
          href="https://github.com/zstenger93"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27s-1.36.09-2 .27c-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
          </svg>
          <span class="social-name">GitHub</span> <span class="social-arrow" aria-hidden="true">↗</span>
        </a>
        <a
          class="social-link contact-link"
          href="https://www.linkedin.com/in/zstenger/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
          </svg>
          <span class="social-name">Let’s connect</span> <span class="social-arrow" aria-hidden="true">↗</span>
        </a>
      </nav>
    </header>

    <main>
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
          <ConflictTitle :reduced-motion="reducedMotion" />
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
            <span class="repository-version">v2.0</span>
          </div>
          <p class="intro-note">
            Made by hand. Built with code.<br /><span>And everything in between.</span>
          </p>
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
          <div v-if="smallScreen" class="toolbar-actions">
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
                <option value="">Year</option>
                <option
                  v-for="year in years"
                  :key="year.year"
                  :value="year.year"
                >
                  {{ year.year }}
                </option>
              </select><span aria-hidden="true">⌄</span>
            </div>
          </div>
        </div>

        <div
          v-if="!smallScreen"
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
            :data-branch="branch.id"
            :title="
              filter === branch.id
                ? 'Show all branches'
                : `Filter to ${branch.name}`
            "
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
            ref="viewport"
            :inert="!layoutVisible || timelineView !== 'graph'"
            class="graph-scroll"
            :class="{ 'graph-inactive': timelineView !== 'graph' }"
            role="region"
            tabindex="0"
            :aria-label="`Life graph, ${firstYear} to ${lastYear}. Scroll in either direction or use the arrow keys.`"
            :aria-busy="playing"
            @scroll.passive="onScroll"
            @keydown="onGraphKey"
            @pointerdown.self="hovered = null"
          >
            <TimelineGraph
              :graph-width="graphWidth"
              :graph-height="graphHeight"
              :progress="progress"
              :filter="filter"
              :ancestry-edges="ancestryEdges"
              :heartbeat-enabled="heartbeatEnabled"
              :heart-direction="heartDirection"
              :heart-pulses="heartPulses"
              :heart-tracing="heartTracing"
              :active-id="activeId"
              :heart-lit="heartLit"
              :pinned="pinned"
              :merge-reaction="mergeReaction"
              :personality="personality"
              :caption-layouts="captionLayouts"
              :reduced-motion="reducedMotion"
              @hover="hoverCommit"
              @leave="leavePreview"
              @focus="focusCommit"
              @select="toggleCommit"
            />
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
                <CloseIcon />
              </button>
            </div>
            <p class="preview-event-name">
              {{ activeCommit.title.replaceAll("\n", " ") }}
            </p>
            <h2>{{ activeCommit.subject }}</h2>
            <p class="preview-date">{{ activeCommit.date }}</p>
            <p class="preview-summary">
              {{ previewSummary(activeCommit.summary) }}
            </p>
            <div class="preview-footer">
              <button
                type="button"
                class="open-details"
                @click="openCommit(activeCommit)"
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
            :permalink="permalink"
            :language-installing="mergeReaction?.id === 'japan'"
            @close="closePreview"
            @navigate="openCommit"
          />
          <div
            class="reveal-progress"
            :style="{ width: `${progress * 100}%` }"
            :class="{ finished: !playing }"
            aria-hidden="true"
          ></div>
        </div>

        <TimelineOverview
          v-show="timelineView === 'graph'"
          :graph-width="graphWidth"
          :graph-height="graphHeight"
          :view-width="viewWidth"
          :view-height="viewHeight"
          :scroll-left="scrollLeft"
          :scroll-top="scrollTop"
          :zoom="zoom"
          :filter="filter"
          @interact="playing && completeIntro()"
          @pan="panOverview"
          @zoom="changeZoom"
          @reset="resetView"
        />
      </section>
      <footer class="site-footer intro-chrome" style="--reveal-order: 5">
        <p>A few different lives. <span>All of them mine.</span></p>
        <div class="footer-meta">
          <span class="footer-counts">{{ visibleCount }} commits
            <span class="status-divider">/</span>
            {{ filter === "all" ? `${branches.length} branches` : branchById(filter).name }}
            <span class="status-divider">/</span> one life</span>
          <span class="footer-timeline">{{ timelineView === "log" ? "Newest first" : "Chapter-spaced timeline" }}
            <span class="status-divider">·</span> {{ firstYear }}–{{ lastYear }}</span>
        </div>
      </footer>
    </main>

    <AboutCommit v-if="aboutOpen" @close="closeAbout" />
  </div>
</template>
