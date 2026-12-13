<script setup>
import ThreeProjectProblem from "./ThreeProjectProblem.vue";
import CloseIcon from "./CloseIcon.vue";
import { computed, nextTick, onActivated, onDeactivated, onBeforeUnmount, ref } from "vue";
import { completeCommand, executeCommand } from "../timeline/commands.js";

const props = defineProps({ branch: { type: String, default: "all" } });
const emit = defineEmits(["close", "checkout", "navigate"]);
const command = ref("");
const input = ref(null);
const transcript = ref(null);
const viewportStyle = ref({});
function fitViewport() {
  const viewport = window.visualViewport;
  const height = viewport?.height ?? window.innerHeight;
  const keyboardInset = viewport
    ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
    : 0;
  viewportStyle.value = {
    "--shell-viewport-height": `${height}px`,
    "--shell-keyboard-inset": `${keyboardInset}px`,
  };
}
function watchViewport() {
  fitViewport();
  window.addEventListener("resize", fitViewport);
  window.visualViewport?.addEventListener("resize", fitViewport);
  window.visualViewport?.addEventListener("scroll", fitViewport);
}
function unwatchViewport() {
  window.removeEventListener("resize", fitViewport);
  window.visualViewport?.removeEventListener("resize", fitViewport);
  window.visualViewport?.removeEventListener("scroll", fitViewport);
}
const entries = ref([
  {
    lines: [
      { text: "Life shell ready. Type help to explore.", tone: "accent" },
    ],
  },
]);
const hasProjects = computed(() => entries.value.some(entry => entry.action?.type === "projects"));
const history = ref([]);
let historyIndex = 0;
let draft = "";
let sequence = 0;
function scrollOutput() {
  nextTick(() => {
    if (transcript.value)
      transcript.value.scrollTop = transcript.value.scrollHeight;
  });
}
function submit() {
  const value = command.value.trim();
  if (!value) return;
  const result = executeCommand(value, { branch: props.branch });
  if (history.value.at(-1) !== value) history.value.push(value);
  history.value = history.value.slice(-50);
  historyIndex = history.value.length;
  draft = "";
  command.value = "";
  if (result.clear) entries.value = [];
  else
    entries.value = [
      ...entries.value,
      { id: ++sequence, command: value, ...result },
    ].slice(-80);
  if (result.action?.type === "checkout")
    emit("checkout", result.action.branch);
  if (result.action?.type === "projects") {
    nextTick(() => {
      const entry = transcript.value?.lastElementChild;
      if (entry) transcript.value.scrollTop = entry.offsetTop - transcript.value.offsetTop;
      entry?.querySelector(".project-controls button")?.focus({ preventScroll: true });
    });
  } else {
    scrollOutput();
    input.value?.focus();
  }
}
function inputKey(event) {
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    emit("close");
  }
  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    event.preventDefault();
    if (historyIndex === history.value.length) draft = command.value;
    historyIndex = Math.max(
      0,
      Math.min(
        history.value.length,
        historyIndex + (event.key === "ArrowUp" ? -1 : 1),
      ),
    );
    command.value =
      historyIndex === history.value.length
        ? draft
        : history.value[historyIndex];
  }
  if (event.key === "Tab" && !event.shiftKey && command.value) {
    event.preventDefault();
    const completed = completeCommand(command.value);
    command.value = completed.value;
    if (completed.matches.length > 1) {
      entries.value = [
        ...entries.value,
        {
          id: ++sequence,
          lines: [{ text: completed.matches.join("  ·  "), tone: "muted" }],
        },
      ].slice(-80);
      scrollOutput();
    }
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "l") {
    event.preventDefault();
    entries.value = [];
  }
}
function selectEvent(id) {
  emit("navigate", id);
  emit("close");
}
onActivated(() => {
  watchViewport();
  input.value?.focus({ preventScroll: true });
  scrollOutput();
});
onDeactivated(unwatchViewport);
onBeforeUnmount(unwatchViewport);
</script>

<template>
  <section
    class="command-terminal"
    :class="{ 'has-projects': hasProjects }"
    :style="viewportStyle"
    role="dialog"
    aria-modal="false"
    aria-labelledby="shell-title"
    @keydown.esc.stop.prevent="emit('close')"
  >
    <header class="shell-titlebar">
      <span class="shell-mark" aria-hidden="true">&gt;_</span>
      <h2 id="shell-title">life shell</h2>
      <span class="shell-location">~/life · {{ branch }}</span>
      <button
        type="button"
        class="shell-close"
        aria-label="Close terminal"
        @click="emit('close')"
      >
        <CloseIcon />
      </button>
    </header>
    <div
      ref="transcript"
      class="shell-transcript"
      role="log"
      aria-label="Terminal output"
      aria-live="polite"
      aria-relevant="additions"
      tabindex="0"
    >
      <div
        v-for="(entry, index) in entries"
        :key="entry.id ?? `welcome-${index}`"
        class="shell-entry"
      >
        <p v-if="entry.command" class="shell-echo">
          <span aria-hidden="true">❯</span> {{ entry.command }}
        </p>
        <p
          v-for="(line, lineIndex) in entry.lines"
          :key="lineIndex"
          :class="`shell-output ${line.tone}`"
          :aria-hidden="['steam', 'art'].includes(line.tone) ? true : undefined"
        >
          {{ line.text }}
        </p>
        <ThreeProjectProblem v-if="entry.action?.type === 'projects'" />
        <ul v-if="entry.events" class="shell-events" :class="{ 'shell-oneline': entry.format === 'oneline' }">
          <li v-for="event in entry.events" :key="event.id">
            <button type="button" :title="`${event.date} · ${event.subject}`" @click="selectEvent(event.id)">
              <template v-if="entry.format === 'oneline'">
                <code class="shell-hash">{{ event.hash }}</code><span class="shell-subject">{{ event.subject }}</span>
              </template>
              <template v-else>
                <span>{{ event.date }}</span><strong>{{
                  event.title.replaceAll("\n", " ")
                }}</strong><small>{{ event.subject }}</small>
              </template>
            </button>
          </li>
        </ul>
      </div>
    </div>
    <form class="shell-form" @submit.prevent="submit">
      <label class="shell-prompt" for="shell-command"><span aria-hidden="true">❯</span><span class="sr-only">Terminal command</span></label>
      <input
        id="shell-command"
        ref="input"
        v-model="command"
        name="command"
        type="text"
        autocomplete="off"
        autocapitalize="off"
        autocorrect="off"
        :spellcheck="false"
        aria-describedby="shell-help"
        placeholder="help"
        @keydown="inputKey"
      />
      <button type="submit" class="shell-run" aria-label="Run command">
        Run
      </button>
    </form>
    <p id="shell-help" class="shell-help">
      Tab complete · ↑/↓ history · Esc close · Ctrl/⌘ K toggle
    </p>
  </section>
</template>

<style scoped>
.command-terminal {
  position: fixed;
  z-index: 25;
  right: clamp(12px, 3.2vw, 64px);
  bottom: calc(20px + var(--shell-keyboard-inset, 0px));
  width: min(660px, calc(100vw - 24px));
  max-height: calc(var(--shell-viewport-height, 100dvh) - 40px);
  display: flex;
  flex-direction: column;
  border: 1px solid #536174;
  border-radius: 10px;
  background: #10151bf7;
  backdrop-filter: blur(18px);
  box-shadow: 0 16px 75px #0009;
  color: #d3dce8;
  overflow: hidden;
  animation: shell-enter 0.18s ease-out;
  font-family: var(--mono);
}
.shell-titlebar {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 43px;
  padding: 8px 16px;
  border-bottom: 1px solid #303a47;
  background: #1b222c;
}
.shell-mark {
  color: var(--mint);
  font-size: 15px;
}
h2 {
  font: 12px var(--mono);
  margin: 0;
  color: #dce5ef;
}
.shell-location {
  margin-left: auto;
  font-size: 10px;
  color: #94a2b6;
}
.shell-close {
  display: grid;
  place-items: center;
  padding: 0;
  flex: 0 0 auto;
  border: 0;
  background: none;
  color: #bac6d6;
  font-size: 24px;
  width: 28px;
  height: 28px;
  line-height: 1;
}
.shell-transcript {
  height: min(340px, 45svh);
  min-height: 0;
  flex: 1 1 auto;
  overflow: auto;
  overscroll-behavior: contain;
  touch-action: pan-y;
  -webkit-overflow-scrolling: touch;
  padding: 17px 18px;
  scrollbar-width: thin;
  scrollbar-color: #47546a transparent;
}
.has-projects .shell-transcript {
  height: min(590px, 68svh);
}
.shell-entry + .shell-entry {
  margin-top: 15px;
}
.shell-echo {
  margin: 0 0 6px;
  font-size: 12px;
  color: #eef4fa;
  overflow-wrap: anywhere;
}
.shell-echo > span {
  color: var(--mint);
}
.shell-output {
  margin: 3px 0;
  font-size: 11px;
  line-height: 1.8;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.accent {
  color: #91ddbb;
}
.muted {
  color: #95a4b9;
}
.error {
  color: #f2ad98;
}
.shell-form {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-top: 1px solid #303a47;
}
.shell-prompt {
  color: var(--mint);
}
input {
  min-width: 0;
  flex: 1;
  width: 100%;
  padding: 4px;
  background: transparent;
  color: #edf4fa;
  font: 13px var(--mono);
  border: none;
  border-radius: 2px;
  caret-color: var(--mint);
}
.shell-run {
  border: 1px solid #3e4d60;
  border-radius: 4px;
  background: #202b38;
  color: #c9d9e8;
  font: 11px var(--mono);
  padding: 5px 10px;
}
.shell-help {
  flex: 0 0 auto;
  padding: 0 16px 11px;
  margin: 0;
  color: #8d9daf;
  font-size: 9px;
  line-height: 1.6;
}
.shell-events {
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
}
.shell-events button {
  display: grid;
  width: 100%;
  gap: 3px;
  border: 0;
  border-top: 1px solid #24303e;
  padding: 9px 5px;
  background: transparent;
  text-align: left;
  color: #d1dce9;
  font-family: var(--mono);
}
.shell-events button:hover {
  background: #253345;
}
.shell-events span {
  font-size: 9px;
  color: #92a4bc;
}
.shell-events strong {
  font-size: 11px;
  font-weight: 500;
}
.shell-events small {
  color: #9fbdaf;
  font-size: 10px;
}
.shell-oneline button { display: flex; align-items: baseline; gap: 12px; padding-block: 4px; min-width: 0; }
.shell-hash { flex: 0 0 auto; color: #e6b564; font: 11px var(--mono); }
.shell-oneline .shell-subject { flex: 1; min-width: 0; color: #d3dce8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 11px; }
@keyframes shell-enter {
  from {
    opacity: 0;
    translate: 0 8px;
  }
  to {
    opacity: 1;
    translate: 0 0;
  }
}
@media (max-width: 700px) {
  .command-terminal {
    bottom: calc(12px + var(--shell-keyboard-inset, 0px));
    height: min(640px, calc(var(--shell-viewport-height, 100dvh) - 24px));
    max-height: calc(var(--shell-viewport-height, 100dvh) - 24px);
  }
  .shell-location {
    max-width: 110px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .shell-transcript {
    height: auto;
  }
  input {
    font-size: 16px;
  }
  .shell-output {
    font-size: 12px;
  }
  .shell-help {
    font-size: 8px;
  }
}
.steam {
  color: #b7ddcb;
  animation: coffee-steam 1.6s ease-in-out 2;
}
.art {
  color: #b7c8db;
}
@keyframes coffee-steam {
  0%,
  100% {
    opacity: 0.6;
    translate: 0 0;
  }
  50% {
    opacity: 1;
    translate: 0 -2px;
  }
}
</style>
