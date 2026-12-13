import { computed, onMounted, onBeforeUnmount, ref } from "vue";
import { commits } from "./data.js";
import { commitURL, linkedCommit } from "./links.js";

const byId = new Map(commits.map((commit) => [commit.id, commit]));
// URL history and selection share one owner across both timeline projections.
export function useCommitSelection({ onSelect, beforeRestore, onEmpty }) {
  const hovered = ref(null);
  const pinned = ref(null);
  const activeId = computed(() => pinned.value ?? hovered.value);
  const activeCommit = computed(() => byId.get(activeId.value));
  const selectedCommit = computed(() => byId.get(pinned.value));
  const permalink = computed(() =>
    commitURL(pinned.value, window.location.href),
  );
  function writeSelectionURL(id) {
    const url = commitURL(id, window.location.href);
    if (url !== window.location.href) window.history.pushState(null, "", url);
  }
  function openCommit(commit, { updateURL = true } = {}) {
    pinned.value = commit.id;
    hovered.value = null;
    if (updateURL) writeSelectionURL(commit.id);
    onSelect(commit);
  }
  function restoreSelectionURL() {
    const commit = linkedCommit(window.location.href);
    if (commit) {
      beforeRestore();
      openCommit(commit, { updateURL: false });
    } else onEmpty();
  }
  onMounted(() => window.addEventListener("popstate", restoreSelectionURL));
  onBeforeUnmount(() =>
    window.removeEventListener("popstate", restoreSelectionURL),
  );
  return {
    hovered,
    pinned,
    activeId,
    activeCommit,
    selectedCommit,
    permalink,
    openCommit,
    writeSelectionURL,
  };
}
