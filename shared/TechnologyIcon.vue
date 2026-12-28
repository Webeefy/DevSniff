<script setup lang="ts">
import sprite from "./marks.svg?no-inline";
defineProps<{ name?: string }>();
</script>
<template>
  <svg v-if="name && name !== 'network'" aria-hidden="true" viewBox="0 0 24 24">
    <use :href="sprite + '#tech-' + name" />
  </svg>
  <svg v-else aria-hidden="true" viewBox="0 0 14 14">
    <path
      v-if="name === 'network'"
      d="M5 1h4v4H5zM1 9h4v4H1zM9 9h4v4H9zM6.5 5h1v2h4v2h-1V8h-7v1h-1V7h4z"
    />
    <path v-else fill="none" stroke="currentColor" d="M7 1 13 4v6l-6 3-6-3V4zM1 4l6 3 6-3M7 7v6" />
  </svg>
</template>
