<script setup>
import { assetURL, assetSrcset } from "../timeline/assets.js";
import CloseIcon from "./CloseIcon.vue";
import { spokenLanguages, technologyGroups } from "../timeline/technologies.js";
import TechnologyBadges from "./TechnologyBadges.vue";
const stackGroups = technologyGroups();
import { OnyxButton } from "sit-onyx";
const emit = defineEmits(["close"]);
const portrait = {
  src: assetURL("/images/about/heartbeat-glitch-warm-480.webp"),
  srcset: assetSrcset("/images/about/heartbeat-glitch-warm-480.webp 480w, /images/about/heartbeat-glitch-warm-960.webp 960w"),
};
</script>

<template>
  <dialog
    id="about-dialog"
    class="about-commit"
    aria-labelledby="about-title"
    @cancel.prevent="emit('close')"
    @click="$event.target === $event.currentTarget && emit('close')"
  >
    <header class="about-command-bar">
      <p>
        <span aria-hidden="true">❯</span> git show
        <span class="about-command-ref">life:ABOUT.md</span>
      </p>
      <button
        type="button"
        class="about-close"
        aria-label="Close about me"
        autofocus
        @click="emit('close')"
      >
        <CloseIcon />
      </button>
    </header>
    <div class="about-commit-scroll">
      <div class="about-commit-meta">
        <svg
          width="31"
          height="24"
          viewBox="0 0 31 24"
          fill="none"
          aria-hidden="true"
        >
          <path d="M0 12h10m11 0h10" stroke="currentColor" stroke-width="1.5" />
          <circle
            cx="15.5"
            cy="12"
            r="5.5"
            stroke="currentColor"
            stroke-width="1.5"
          />
        </svg>
        <span class="about-file">ABOUT.md</span>
        <span class="about-ref">life</span>
        <span class="about-head">HEAD</span>
      </div>
      <div class="about-commit-body">
        <div class="about-copy">
          <p class="about-author"><span>Author:</span> Zsolt Stenger</p>
          <h2 id="about-title">Hi, I’m Zsolt.</h2>
          <p class="about-subject">feat: keep learning, keep making</p>
          <div class="about-message">
            <div class="about-message-line">
              <span class="about-diff-sign" aria-hidden="true">+</span>
              <p>
                I learn by making things, getting stuck, and becoming
                disproportionately invested in understanding why. Sometimes that
                involves a debugger, sometimes a chisel. Both have heard
                language I wouldn’t put on a portfolio.
              </p>
            </div>
            <div class="about-message-line">
              <span class="about-diff-sign" aria-hidden="true">+</span>
              <p>
                I appreciate careful work, honest feedback, and people who can
                say ‘I don’t know.’ Especially when we can follow it with ‘let’s
                find out.’ I'm patient with difficult problems. Less so with my
                own excuses for avoiding them.
              </p>
            </div>
            <blockquote class="about-quote">
              “The comfort zone is a beautiful place… but nothing grows there.”
            </blockquote>
            <div class="about-message-line">
              <span class="about-diff-sign" aria-hidden="true">+</span>
              <p>
                The connection between all of this? Curiosity, mostly. Followed
                by “how hard can it be?” and a growing collection of very
                specific answers.
              </p>
            </div>
          </div>
          <section class="about-languages" aria-label="Human languages">
            <h3>Human languages</h3>
            <dl>
              <div v-for="language in spokenLanguages" :key="language.name">
                <dt>{{ language.name }}</dt>
                <dd>{{ language.level }}</dd>
              </div>
            </dl>
          </section>
          <section
            class="about-stack"
            aria-label="Languages and tools from my projects"
          >
            <h3>Languages &amp; tools</h3>
            <div v-for="group in stackGroups" :key="group.label">
              <h4>{{ group.label }}</h4>
              <TechnologyBadges :items="group.items" />
            </div>
          </section>
          <div class="about-commit-links">
            <OnyxButton
              label="GitHub"
              mode="outline"
              color="neutral"
              :link="{
                href: 'https://github.com/zstenger93',
                target: '_blank',
              }"
            />
            <OnyxButton
              label="Strava"
              mode="outline"
              color="neutral"
              :link="{
                href: 'https://www.strava.com/athletes/168714238',
                target: '_blank',
              }"
            />
            <OnyxButton
              label="Connect on LinkedIn"
              mode="outline"
              color="neutral"
              :link="{
                href: 'https://www.linkedin.com/in/zstenger/',
                target: '_blank',
              }"
            />
          </div>
        </div>
        <figure class="about-portrait">
          <img
            :src="portrait.src"
            :srcset="portrait.srcset"
            sizes="(max-width: 700px) 260px, 340px"
            width="1024"
            height="1536"
            alt="Zsolt smiling after Heartbeat Ultra, wearing his orange neck warmer and medal, with mint pixel fragments dissolving around the edges."
            decoding="async"
          />
          <figcaption>
            Heartbeat Ultra <span aria-hidden="true">·</span> November 2026
          </figcaption>
        </figure>
      </div>
    </div>
    <footer class="about-commit-footer">
      <span aria-hidden="true">+</span> Always a work in progress.<span
        class="about-footer-ref"
      >on branch life</span>
    </footer>
  </dialog>
</template>

<style scoped>
.about-commit {
  --onyx-font-family-paragraph: var(--sans);
  --onyx-font-family-h: var(--sans);
  font-family: var(--sans);
  width: min(940px, calc(100% - 40px));
  max-width: none;
  max-height: calc(100dvh - 40px);
  padding: 0;
  margin: auto;
  color: #e6eaf0;
  background: #14181e;
  border: 1px solid #3e4955;
  border-radius: 12px;
  box-shadow: 0 28px 100px #0009;
  overflow: hidden;
}
.about-commit[open] {
  display: flex;
  flex-direction: column;
}
.about-commit::backdrop {
  background: #07090cbd;
  backdrop-filter: blur(7px);
}
.about-command-bar {
  display: flex;
  flex-shrink: 0;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 13px 20px;
  border-bottom: 1px solid #ffffff12;
  background: #11151a;
}
.about-command-bar p {
  margin: 0;
  font: 12px/1.6 var(--mono);
  color: #99a6b6;
}
.about-command-bar p > span:first-child {
  color: #85d6b3;
  margin-right: 9px;
}
.about-command-ref {
  color: #d7dfe9;
}
.about-close {
  padding: 0;
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border: 1px solid #ffffff15;
  border-radius: 5px;
  background: transparent;
  color: #a7b3c2;
  font-size: 24px;
  line-height: 1;
}
.about-close:hover {
  background: #ffffff0a;
  color: white;
}
.about-close:focus-visible {
  outline: 2px solid #85d6b3;
  outline-offset: 3px;
}
.about-commit-scroll {
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  min-height: 0;
}
.about-commit-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 24px 32px 0;
  color: #85d6b3;
  font: 12px var(--mono);
}
.about-file {
  color: #b7c3d1;
  margin-right: 6px;
}
.about-ref {
  border: 1px solid #85d6b35c;
  background: #85d6b30a;
  border-radius: 4px;
  padding: 4px 8px;
}
.about-head {
  color: #82909f;
  font-size: 10px;
}
.about-commit-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  align-items: center;
  gap: 8px;
  padding: 24px 24px 28px 32px;
}
.about-copy {
  position: relative;
  z-index: 1;
}
.about-author {
  margin: 0 0 17px;
  color: #c9d1dd;
  font: 12px/1.7 var(--mono);
}
.about-author span {
  color: #7d8b9b;
  margin-right: 8px;
}
.about-copy h2 {
  margin: 0 0 12px;
  font-size: clamp(32px, 4vw, 43px);
  font-weight: 650;
  letter-spacing: -1.5px;
  line-height: 1.15;
}
.about-subject {
  margin: 0 0 26px;
  color: #85d6b3;
  font: 12px/1.8 var(--mono);
}
.about-message {
  display: grid;
  gap: 17px;
}
.about-message-line {
  display: grid;
  grid-template-columns: 12px minmax(0, 1fr);
  column-gap: 12px;
}
.about-diff-sign {
  color: #85d6b38c;
  font: 14px/1.9 var(--mono);
  user-select: none;
}
.about-message p {
  margin: 0;
  color: #b9c3cf;
  font-size: 16px;
  line-height: 1.7;
}
.about-quote {
  margin: 2px 0 2px 24px;
  padding: 2px 0 2px 14px;
  border-left: 2px solid #85d6b34d;
  color: #99a8b8;
  font-size: 15px;
  font-style: italic;
  line-height: 1.75;
}
.about-languages,
.about-stack {
  margin: 28px 0 0 24px;
  padding-top: 20px;
  border-top: 1px solid #ffffff12;
}
.about-languages h3,
.about-stack h3 {
  margin: 0 0 14px;
  color: #d5dfe9;
  font: 13px var(--mono);
}
.about-languages dl {
  margin: 0;
  display: grid;
  gap: 9px;
}
.about-languages dl > div {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  font-size: 14px;
}
.about-languages dt {
  color: #b9c3cf;
}
.about-languages dd {
  margin: 0;
  color: #85d6b3;
}
.about-stack h4 {
  margin: 17px 0 0;
  color: #8999a9;
  font: 11px var(--mono);
}
.about-stack-note {
  color: #8999a9;
  font-size: 12px;
  line-height: 1.6;
  margin: 14px 0 0;
}
.about-commit-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 26px 0 0 24px;
}
.about-portrait {
  margin: 0;
  align-self: start;
  position: sticky;
  top: 20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
.about-portrait img {
  display: block;
  width: 100%;
  height: auto;
  max-width: 340px;
  object-fit: contain;
  mask-image: linear-gradient(to bottom, black 86%, transparent 100%);
}
.about-portrait figcaption {
  margin-top: 6px;
  color: #83929f;
  text-align: center;
  font: 10px/1.6 var(--mono);
}
.about-portrait figcaption span {
  margin-inline: 5px;
  color: #85d6b3;
}
.about-commit-footer {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  flex-shrink: 0;
  padding: 15px 25px;
  border-top: 1px solid #ffffff12;
  color: #9cabb8;
  font: 11px/1.6 var(--mono);
}
.about-commit-footer > span:first-child {
  color: #85d6b3;
}
.about-footer-ref {
  margin-left: auto;
  color: #7e8e9c;
}
@media (max-width: 700px) {
  .about-commit {
    width: calc(100% - 24px);
    max-height: calc(100dvh - 24px);
  }
  .about-command-bar {
    padding: 10px 14px;
  }
  .about-command-bar p {
    font-size: 10px;
  }
  .about-commit-meta {
    padding: 20px 20px 0;
  }
  .about-commit-body {
    grid-template-columns: minmax(0, 1fr);
    padding: 12px 20px 26px;
    gap: 26px;
  }
  .about-portrait {
    grid-row: 1;
    position: static;
  }
  .about-portrait img {
    max-width: 230px;
  }
  .about-copy h2 {
    font-size: 36px;
  }
  .about-message-line {
    gap: 8px;
  }
  .about-subject {
    margin-bottom: 23px;
  }
  .about-languages,
  .about-stack {
    margin: 28px 0 0 24px;
    padding-top: 20px;
    border-top: 1px solid #ffffff12;
  }
  .about-languages h3,
  .about-stack h3 {
    margin: 0 0 14px;
    color: #d5dfe9;
    font: 13px var(--mono);
  }
  .about-languages dl {
    margin: 0;
    display: grid;
    gap: 9px;
  }
  .about-languages dl > div {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    font-size: 14px;
  }
  .about-languages dt {
    color: #b9c3cf;
  }
  .about-languages dd {
    margin: 0;
    color: #85d6b3;
  }
  .about-stack h4 {
    margin: 17px 0 0;
    color: #8999a9;
    font: 11px var(--mono);
  }
  .about-stack-note {
    color: #8999a9;
    font-size: 12px;
    line-height: 1.6;
    margin: 14px 0 0;
  }
  .about-commit-links {
    margin-left: 20px;
  }
  .about-commit-footer {
    padding-inline: 18px;
    font-size: 10px;
  }
}
</style>
