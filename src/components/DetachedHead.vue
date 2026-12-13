<script setup>
const home = import.meta.env.BASE_URL;
</script>

<template>
  <main class="detached-page">
    <a class="detached-brand" :href="home">Zsolt Stenger<span>.</span></a>
    <section class="detached-card" aria-labelledby="detached-title">
      <p class="detached-code">404 · REFERENCE NOT FOUND</p>
      <svg
        class="detached-graph"
        viewBox="0 0 360 110"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M0 75H105C145 75 140 30 180 30H236"
          stroke="#85d6b3"
          stroke-width="2"
        />
        <path d="M105 75H360" stroke="#728096" stroke-width="2" />
        <path d="M236 30H300" stroke="#85d6b3" stroke-dasharray="3 7" />
        <circle
          cx="105"
          cy="75"
          r="5"
          fill="#101216"
          stroke="#85d6b3"
          stroke-width="2"
        />
        <circle
          cx="300"
          cy="30"
          r="8"
          fill="#101216"
          stroke="#85d6b3"
          stroke-width="2"
        />
      </svg>
      <h1 id="detached-title">Detached HEAD.</h1>
      <p>You’ve checked out a branch that doesn’t exist.</p>
      <p class="detached-quip">
        Somehow, this still isn’t my worst navigation decision.
      </p>
      <a class="detached-return" :href="home">← Return to the timeline</a>
    </section>
    <p class="detached-footer">// No commits were harmed. Your URL, however…</p>
  </main>
</template>

<style>
html,
body,
#root {
  margin: 0;
  min-height: 100%;
  color-scheme: dark;
}
body {
  background: #101216;
  color: #d6dde7;
  font-family: "Manrope Variable", sans-serif;
}
* {
  box-sizing: border-box;
}
.detached-page {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  padding: 28px clamp(22px, 6vw, 90px);
}
.detached-brand {
  width: fit-content;
  color: #e0e5ec;
  font-size: 19px;
  font-weight: 700;
  text-decoration: none;
}
.detached-brand span {
  color: #85d6b3;
}
.detached-card {
  width: min(100%, 560px);
  margin: auto;
  padding: 60px 0;
}
.detached-code,
.detached-footer {
  color: #8695a7;
  font:
    10px/1.8 "JetBrains Mono Variable",
    monospace;
  letter-spacing: 1px;
}
.detached-graph {
  width: min(100%, 360px);
  height: auto;
  margin: 30px 0 12px;
}
.detached-card h1 {
  font-size: clamp(32px, 6vw, 52px);
  margin: 0 0 16px;
  letter-spacing: -2px;
}
.detached-card p {
  line-height: 1.8;
}
.detached-card .detached-quip {
  color: #94a1b2;
  max-width: 430px;
}
.detached-return {
  display: inline-block;
  margin-top: 24px;
  padding: 11px 15px;
  border: 1px solid #85d6b359;
  border-radius: 5px;
  color: #85d6b3;
  font-size: 13px;
  text-decoration: none;
}
.detached-return:hover {
  background: #85d6b30a;
  border-color: #85d6b3;
}
a:focus-visible {
  outline: 2px solid #85d6b3;
  outline-offset: 5px;
}
.detached-footer {
  letter-spacing: 0;
}
</style>
