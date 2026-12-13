<script setup>
import { computed, ref, onMounted } from "vue";
import { OnyxButton } from "sit-onyx";
import {
  TERMINAL_DURATION,
  TERMINAL_OUTPUT,
  typedCommand,
} from "../timeline/intro.js";
const props = defineProps({
  terminalElapsed: { type: Number, required: true },
});
const emit = defineEmits(["skip"]);
const dialog = ref(null);
const commandText = computed(() => typedCommand(props.terminalElapsed));
const outputLines = computed(() =>
  TERMINAL_OUTPUT.filter((line) => props.terminalElapsed >= line.at),
);
onMounted(() => dialog.value?.showModal());
</script>
<template>
  <dialog
    ref="dialog"
    class="terminal-intro"
    :class="{ 'terminal-leaving': terminalElapsed >= TERMINAL_DURATION - 1200 }"
    aria-labelledby="terminal-title"
    @cancel.prevent="emit('skip')"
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
          @click="emit('skip')"
        />
      </div>
    </div>
  </dialog>
</template>
