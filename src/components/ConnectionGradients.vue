<script setup>
import { gradientId } from "../timeline/railGradients.js";
defineProps({
  prefix: { type: String, required: true },
  connections: { type: Array, required: true },
});
</script>

<template>
  <defs>
    <linearGradient
      v-for="connection in connections"
      :id="gradientId(prefix, connection.id)"
      :key="connection.id"
      gradientUnits="userSpaceOnUse"
      :x1="connection.x1"
      :y1="connection.y1"
      :x2="connection.x2"
      :y2="connection.y2"
    >
      <stop offset="0" :stop-color="connection.fromColor" />
      <stop offset="1" :stop-color="connection.toColor" />
    </linearGradient>
  </defs>
</template>
