<script setup>
import { assetURL, assetSrcset } from "../timeline/assets.js";
import CloseIcon from "./CloseIcon.vue";
import {
  computed,
  nextTick,
  onMounted,
  onBeforeUnmount,
  ref,
  watch,
} from "vue";
import { commits, branchById, branchQuips } from "../timeline/data.js";
import CommitLocation from "./CommitLocation.vue";
import CommitRoute from "./CommitRoute.vue";
import TechnologyBadges from "./TechnologyBadges.vue";
import { technologiesFor } from "../timeline/technologies.js";
import { detailsFor } from "../timeline/details.js";

const props = defineProps({
  commit: { type: Object, required: true },
  permalink: { type: String, required: true },
  languageInstalling: Boolean,
});
const emit = defineEmits(["close", "navigate"]);
const summaryParagraphs = computed(() => props.commit.summary.split(/\n\s*\n/));
const technologies = computed(() => technologiesFor(props.commit));
const root = ref(null);
const copyNotice = ref("");
const manualCopy = ref(false);
const linkField = ref(null);
async function copyLink() {
  const link = props.permalink;
  try {
    await navigator.clipboard.writeText(link);
    if (props.permalink === link) copyNotice.value = "Link copied.";
  } catch {
    // Phone previews over local HTTP may not expose the Clipboard API.
    if (props.permalink !== link) return;
    manualCopy.value = true;
    copyNotice.value = "Select and copy this link.";
    nextTick(() => {
      linkField.value?.focus();
      linkField.value?.select();
    });
  }
}

let pointerStart;
function rememberPointer(event) {
  pointerStart =
    event.button === 0
      ? {
          x: event.clientX,
          y: event.clientY,
          outside: !root.value?.contains(event.target),
        }
      : null;
}
function dismissOutside(event) {
  const start = pointerStart;
  pointerStart = null;
  if (
    !start?.outside ||
    event.detail === 0 ||
    event.button !== 0 ||
    root.value?.contains(event.target) ||
    document.querySelector("dialog[open]") ||
    Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8
  )
    return;
  // Deliberate navigation remains usable while a card is open.
  if (
    event.target.closest(
      ".graph-legend, [data-commit], [data-log-commit], .main-navigation",
    )
  )
    return;
  // Consume the dismissing click so the control behind the card does not activate.
  event.preventDefault();
  event.stopPropagation();
  emit("close");
}
const mobile = ref(false);
let mobileQuery;
function onScreenChange() {
  mobile.value = mobileQuery.matches;
}
onMounted(() => {
  mobileQuery = window.matchMedia("(max-width: 700px)");
  onScreenChange();
  mobileQuery.addEventListener("change", onScreenChange);
  document.addEventListener("pointerdown", rememberPointer, true);
  document.addEventListener("click", dismissOutside, true);
});
onBeforeUnmount(() => {
  mobileQuery?.removeEventListener("change", onScreenChange);
  document.removeEventListener("pointerdown", rememberPointer, true);
  document.removeEventListener("click", dismissOutside, true);
});
const content = ref(null);
const branch = computed(() => branchById(props.commit.branch));
const details = computed(() => detailsFor(props.commit));
const photoIndex = ref(0);
const media = computed(() => [...details.value.photos, ...details.value.videos]);
const galleryLabel = computed(() => details.value.videos.length ? "media" : "photos");
const photo = computed(() => {
  const selected = media.value[photoIndex.value];
  return selected ? { ...selected, src: assetURL(selected.src), srcset: assetSrcset(selected.srcset), avifSrcset: assetSrcset(selected.avifSrcset) } : null;
});
const branchHistory = computed(() =>
  commits
    .filter((commit) => commit.branch === props.commit.branch)
    .toSorted((a, b) => a.x - b.x),
);
const position = computed(() =>
  branchHistory.value.findIndex((commit) => commit.id === props.commit.id),
);
const previous = computed(() => branchHistory.value[position.value - 1]);
const next = computed(() => branchHistory.value[position.value + 1]);

function resetContent() {
  photoIndex.value = 0;
  copyNotice.value = "";
  manualCopy.value = false;
  content.value?.scrollTo({ top: 0 });
  nextTick(() => root.value?.focus({ preventScroll: true }));
}
onMounted(resetContent);
watch(() => props.commit.id, resetContent);
</script>

<template>
  <Teleport to="body" :disabled="!mobile">
    <aside
      id="commit-details"
      ref="root"
      class="commit-details"
      :style="{ '--branch-color': branch.color }"
      aria-labelledby="commit-details-title"
      tabindex="-1"
      @keydown.esc.stop.prevent="emit('close')"
    >
      <header class="details-header">
        <span class="details-branch"><span aria-hidden="true"></span>{{ branch.name }}</span>
        <button
          type="button"
          class="details-share-button"
          title="Copy a direct link to this commit"
          @click="copyLink"
        >
          Share commit
        </button>
        <button
          type="button"
          class="details-close"
          aria-label="Close commit details"
          @click="emit('close')"
        >
          <CloseIcon />
        </button>
      </header>
      <div ref="content" :key="commit.id" class="details-content">
        <div class="details-intro">
          <h2 id="commit-details-title" class="preview-event-name">
            {{ commit.title.replaceAll("\n", " ") }}
          </h2>
          <p class="details-subject">{{ commit.subject }}</p>
          <p class="preview-date">{{ commit.date }}</p>
          <TechnologyBadges :items="technologies" />
          <p v-if="copyNotice" class="details-share-notice" role="status">
            {{ copyNotice }}
          </p>
          <input
            v-if="manualCopy"
            ref="linkField"
            class="details-link-field"
            aria-label="Commit link"
            :value="permalink"
            readonly
            @focus="$event.target.select()"
          />
        </div>
        <figure
          v-if="photo"
          class="details-photo"
          :class="{
            'photo-cutout': photo.transparent,
            'photo-gallery': media.length > 1,
          }"
        >
          <video
            v-if="photo.type === 'video'"
            :key="photo.src"
            :src="`${photo.src}#t=0.1`"
            :width="photo.width"
            :height="photo.height"
            :aria-label="photo.alt"
            controls
            playsinline
            preload="metadata"
          >
            Your browser does not support video playback.
            <a :href="photo.src">Download {{ photo.caption }}</a>
          </video>
          <picture v-else :key="photo.src">
            <source
              v-if="photo.avifSrcset"
              type="image/avif"
              :srcset="photo.avifSrcset"
              sizes="(max-width: 700px) calc(100vw - 42px), 396px"
            />
            <!-- Order matters: Safari fetches src early unless lazy, sizes and srcset are set first. -->
            <img
              loading="lazy"
              decoding="async"
              sizes="(max-width: 700px) calc(100vw - 42px), 396px"
              :srcset="photo.srcset"
              :src="photo.src"
              :width="photo.width"
              :height="photo.height"
              :alt="photo.alt"
            />
          </picture>
          <nav
            v-if="media.length > 1"
            class="photo-navigation"
            :aria-label="`Commit ${galleryLabel}`"
          >
            <button
              type="button"
              :aria-label="details.videos.length ? 'Previous media' : 'Previous photo'"
              :disabled="photoIndex === 0"
              @click="photoIndex--"
            >
              ←
            </button>
            <span role="status">{{ photoIndex + 1 }} / {{ media.length }}</span>
            <button
              type="button"
              :aria-label="details.videos.length ? 'Next media' : 'Next photo'"
              :disabled="photoIndex === media.length - 1"
              @click="photoIndex++"
            >
              →
            </button>
          </nav>
          <figcaption>{{ photo.caption }}</figcaption>
        </figure>
        <div class="details-story">
          <p v-if="commit.introduction" class="story-tools">
            {{ commit.introduction }}
          </p>
          <div class="preview-summary">
            <p v-for="(paragraph, index) in summaryParagraphs" :key="index">{{ paragraph }}</p>
          </div>
          <a
            v-if="commit.website"
            class="project-website"
            :href="commit.website"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="`${commit.linkLabel ?? 'Visit live site'}: ${commit.title} (opens in a new tab)`"
          >{{ commit.linkLabel ?? "Visit live site" }} <span aria-hidden="true">↗</span></a>
          <section
            v-if="details.sections.length"
            class="details-stories"
            :aria-label="
              commit.branch === 'athlete'
                ? 'Race story'
                : 'Projects and experience'
            "
          >
            <details
              v-for="(section, index) in details.sections"
              :key="section.title"
              class="story-section"
              :open="index === 0 && !section.collapsed"
            >
              <summary>
                <span>{{ section.title }}</span><small v-if="section.date">{{
                  section.date
                }}</small>
              </summary>
              <p
                v-if="section.tools && !technologies.length"
                class="story-tools"
              >
                {{ section.tools }}
              </p>
              <div v-if="section.prose" class="story-narrative">
                <p v-for="point in section.points" :key="point">{{ point }}</p>
              </div>
              <ul v-else>
                <li v-for="point in section.points" :key="point">
                  {{ point }}
                </li>
              </ul>
            </details>
          </section>
          <dl v-if="details.facts.length" class="details-facts">
            <div
              v-for="fact in details.facts"
              :key="fact.label"
              :class="{
                'fact-location': fact.location,
                'fact-route': fact.route,
              }"
            >
              <dt :class="{ 'fact-hidden-label': fact.location || fact.route }">
                {{ fact.label }}
              </dt>
              <dd>
                <CommitLocation
                  v-if="fact.location"
                  :key="commit.id"
                  :location="fact.location"
                  :commit-id="commit.id"
                /><CommitRoute
                  v-else-if="fact.route"
                  :key="commit.id"
                  :src="fact.route"
                  :label="fact.label"
                  :distance="fact.value"
                /><template v-else>{{ fact.value }}</template>
              </dd>
            </div>
          </dl>
          <div v-if="commit.merges || commit.forks" class="details-merge">
            <span class="details-section-label">{{
              commit.forks ? "BRANCHES FROM HERE" : "CONNECTED BRANCHES"
            }}</span>
            <span
              v-for="id in commit.merges || commit.forks"
              :key="id"
              class="details-branch-chip"
              :style="{ '--chip-color': branchById(id).color }"
            >{{ branchById(id).name }}</span>
          </div>
          <p v-if="commit.id === 'japan'" class="language-pack" role="status">
            {{
              languageInstalling
                ? "Installing language pack: 日本語…"
                : "Language pack ready: 日本語"
            }}
          </p>
          <p class="details-quip">
            // {{ commit.quip ?? branchQuips[commit.branch] }}
          </p>
        </div>
      </div>
      <footer class="details-actions" aria-label="Commits on this branch">
        <button
          type="button"
          :disabled="!previous"
          :title="
            previous
              ? previous.title.replaceAll('\n', ' ')
              : 'First commit on this branch'
          "
          @click="emit('navigate', previous)"
        >
          ← Previous commit
        </button>
        <button
          type="button"
          :disabled="!next"
          :title="
            next
              ? next.title.replaceAll('\n', ' ')
              : 'Latest commit on this branch'
          "
          @click="emit('navigate', next)"
        >
          Next commit →
        </button>
      </footer>
    </aside>
  </Teleport>
</template>

<style scoped>
.commit-details {
  font-family: var(--sans);
  position: absolute;
  inset: 0 0 0 auto;
  z-index: 8;
  width: min(440px, 46%);
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: #15191f;
  border-left: 1px solid #3c4653;
  box-shadow: -20px 0 60px #0005;
  outline: none;
  isolation: isolate;
}
.commit-details::before {
  content: "";
  position: absolute;
  top: 0;
  left: -1px;
  width: 2px;
  height: 100%;
  background: linear-gradient(transparent, var(--branch-color), transparent);
  transform-origin: center;
  animation: details-trace 450ms ease-out both;
}
.details-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 14px 22px;
  border-bottom: 1px solid #ffffff0d;
}
.details-branch {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--branch-color);
  font: 12px var(--mono);
  min-width: 0;
  overflow-wrap: anywhere;
}
.details-branch > span {
  width: 13px;
  height: 2px;
  background: currentColor;
}
.details-close {
  padding: 0;
  flex: 0 0 auto;
  line-height: 1;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 1px solid #ffffff17;
  border-radius: 5px;
  background: transparent;
  color: #b7c1ce;
  font-size: 24px;
}
.details-close:hover {
  background: #ffffff0a;
  color: white;
}
.details-content {
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  flex: 1;
  min-height: 0;
  animation: details-copy 300ms 80ms ease-out both;
}
.details-intro {
  padding: 24px 22px 18px;
}
.details-section-label {
  font: 10px var(--mono);
  letter-spacing: 0.6px;
  color: #8c98a7;
}
.commit-details h2 {
  font-family: var(--sans);
  font-size: 28px;
  font-weight: 650;
  letter-spacing: -0.55px;
  line-height: 1.3;
  margin: 0 0 12px;
  overflow-wrap: anywhere;
  color: #edf0f5;
}
.details-subject {
  margin: 0 0 12px;
  color: var(--branch-color);
  font: 12px/1.7 var(--mono);
  overflow-wrap: anywhere;
}
.commit-details .preview-date {
  font-size: 12px;
  margin: 0;
  color: #a7b0be;
}
.details-share-button {
  margin-left: auto;
  flex-shrink: 0;
  border: 1px solid #ffffff17;
  border-radius: 5px;
  background: transparent;
  padding: 7px 10px;
  color: var(--branch-color);
  font-size: 12px;
}
.details-share-button:hover {
  background: #ffffff0a;
}
.details-share-notice {
  margin: 14px 0 0;
  font-size: 12px;
  color: #a7b0be;
}
.details-link-field {
  width: 100%;
  margin-top: 10px;
  padding: 8px;
  background: #0e1115;
  border: 1px solid #46515f;
  border-radius: 4px;
  color: #c9d0d9;
  font-size: 13px;
}
.details-photo {
  margin: 0 22px 22px;
}
.details-photo picture {
  display: flex;
  align-items: center;
  justify-content: center;
}
.details-photo video {
  display: block;
  width: 100%;
  height: auto;
  max-height: 40dvh;
  aspect-ratio: 16 / 9;
  background: #080b10;
  border-radius: 9px;
}
.details-photo img {
  display: block;
  width: auto;
  max-width: 100%;
  height: auto;
  max-height: 48vh;
  object-fit: contain;
  background: transparent;
  border-radius: 9px;
}
.details-photo.photo-cutout img {
  background: transparent;
  border-radius: 0;
}
.photo-gallery picture {
  height: min(34dvh, 300px);
}
.details-photo.photo-gallery img {
  width: auto;
  height: auto;
  max-height: 100%;
  background: transparent;
}
.photo-navigation {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 10px;
  color: #a7b0be;
  font: 11px var(--mono);
}
.photo-navigation button {
  min-width: 40px;
  min-height: 36px;
  border: 1px solid #ffffff17;
  border-radius: 5px;
  background: transparent;
  color: var(--branch-color);
  font-size: 18px;
}
.photo-navigation button:not(:disabled):hover {
  background: #ffffff0a;
}
.details-photo figcaption {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 9px;
  color: #8d99a9;
  font-size: 12px;
}
.details-story {
  padding: 0 22px 22px;
}
.commit-details .preview-summary {
  font-size: 16px;
  line-height: 1.7;
  margin: 0 0 24px;
  color: #c9d0d9;
}
.commit-details .preview-summary p { margin: 0; }
.commit-details .preview-summary p + p { margin-top: 14px; }
.project-website {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 24px;
  padding: 9px 13px;
  border: 1px solid var(--branch-color);
  border-radius: 6px;
  color: var(--branch-color);
  font: 13px/1.5 var(--mono);
  text-decoration: none;
}
.project-website:hover {
  background: #ffffff0a;
}
.project-website:focus-visible {
  outline: 2px solid var(--branch-color);
  outline-offset: 4px;
}
.details-stories {
  margin: 0 0 24px;
}
.story-section {
  border-top: 1px solid #ffffff14;
  padding: 16px 0;
}
.story-section:last-child {
  border-bottom: 1px solid #ffffff14;
}
.story-section summary {
  cursor: pointer;
  color: #e0e5ec;
  font-size: 16px;
  font-weight: 600;
}
.story-section summary::marker {
  color: var(--branch-color);
}
.story-section summary small {
  display: block;
  margin: 7px 0 0 16px;
  color: #96a3b2;
  font: 12px/1.6 var(--mono);
}
.story-section summary:focus-visible {
  outline: 2px solid var(--branch-color);
  outline-offset: 5px;
}
.story-tools {
  margin: 14px 0;
  color: var(--branch-color);
  font: 12px/1.8 var(--mono);
}
.story-section ul {
  margin: 14px 0 0;
  padding-left: 19px;
  color: #c9d0d9;
  font-size: 16px;
  line-height: 1.7;
}
.story-section li + li {
  margin-top: 10px;
}
.story-narrative p {
  margin: 12px 0 0;
  color: #b7c1ce;
  font: 13px/1.8 var(--sans);
}
.details-facts {
  margin: 0 0 24px;
  border-top: 1px solid #ffffff10;
}
.details-facts > div {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 1px solid #ffffff10;
  font-size: 14px;
}
.details-facts > .fact-location {
  display: block;
}
.details-facts > .fact-route {
  display: block;
}
.fact-hidden-label {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.details-facts .fact-location dd,
.details-facts .fact-route dd {
  text-align: left;
}
.details-facts dt {
  color: #8f9cab;
}
.details-facts dd {
  margin: 0;
  color: #e0e5ec;
  text-align: right;
}
.details-merge {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin: 24px 0;
}
.details-section-label {
  width: 100%;
  margin-bottom: 4px;
}
.details-branch-chip {
  padding: 5px 8px;
  border: 1px solid color-mix(in srgb, var(--chip-color), transparent 70%);
  border-radius: 4px;
  color: var(--chip-color);
  font: 12px var(--mono);
}
.details-quip {
  color: #8d9b8f;
  font: 12px/1.8 var(--mono);
  margin: 0;
}
.details-actions {
  display: flex;
  gap: 10px;
  flex-shrink: 0;
  padding: 16px 22px;
  border-top: 1px solid #ffffff12;
}
.details-actions button {
  flex: 1;
  min-height: 38px;
  border: 1px solid #46515f;
  border-radius: 5px;
  color: #d2dae4;
  background: #1b2129;
  font-size: 13px;
}
.details-actions button:disabled {
  opacity: 0.35;
  cursor: default;
}
.details-actions button:not(:disabled):hover {
  border-color: var(--branch-color);
  color: var(--branch-color);
}
button:focus-visible,
a:focus-visible {
  outline: 2px solid var(--branch-color);
  outline-offset: 3px;
}
@keyframes details-trace {
  from {
    transform: scaleY(0);
  }
  to {
    transform: scaleY(1);
  }
}
@keyframes details-copy {
  from {
    opacity: 0;
    transform: translateY(7px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@media (max-width: 700px) {
  .commit-details {
    position: fixed;
    inset: max(24px, 6dvh, env(safe-area-inset-top)) 0 0;
    width: 100%;
    height: auto;
    border: 1px solid #46515f;
    border-bottom: 0;
    border-radius: 16px 16px 0 0;
    box-shadow: 0 -18px 70px #0008;
    padding-bottom: env(safe-area-inset-bottom);
  }
  .commit-details::before {
    top: 0;
    left: calc(50% - 24px);
    height: 3px;
    width: 48px;
    border-radius: 3px;
    background: var(--branch-color);
  }
  .details-header {
    padding-top: 18px;
  }
  .commit-details h2 {
    font-size: 26px;
  }
  .details-photo img {
    max-height: 40dvh;
  }
}
@media (prefers-reduced-motion: reduce) {
  *,
  *::before {
    animation: none !important;
  }
}
</style>
