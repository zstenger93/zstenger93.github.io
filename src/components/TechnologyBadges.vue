<script setup>
defineProps({
  items: { type: Array, required: true },
  limit: { type: Number, default: Infinity },
});
</script>
<template>
  <ul
    v-if="items.length"
    class="technology-badges"
    aria-label="Languages and tools"
  >
    <li v-for="name in items.slice(0, limit)" :key="name">{{ name }}</li>
    <li
      v-if="items.length > limit"
      class="technology-more"
      :title="items.slice(limit).join(', ')"
    >
      +{{ items.length - limit
      }}<span class="sr-only"> more: {{ items.slice(limit).join(", ") }}</span>
    </li>
  </ul>
</template>
<style scoped>
.technology-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  list-style: none;
  padding: 0;
  margin: 12px 0 0;
}
.technology-badges li {
  border: 1px solid #6d849a40;
  background: #9eb8d008;
  border-radius: 4px;
  padding: 4px 7px;
  color: #b9c9dc;
  font: 11px/1.5 var(--mono);
}
.technology-badges .technology-more {
  color: #8f9dac;
  background: transparent;
}
</style>
