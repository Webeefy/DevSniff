<script setup lang="ts">
import type { Group } from "./samples";
defineProps<{ group: Group }>();
</script>
<template>
  <div class="group">
    <h3>{{ group.name }}</h3>
    <ul>
      <li v-for="row in group.rows" :key="row.name" class="row">
        <span class="tech-name"
          ><svg class="tech-icon" viewBox="0 0 14 14" aria-hidden="true">
            <use
              v-if="row.icon && row.icon !== 'network'"
              width="14"
              height="14"
              :href="'#tech-' + row.icon"
            />
            <path
              v-else-if="row.icon === 'network'"
              d="M5 1h4v4H5zM1 9h4v4H1zM9 9h4v4H9zM6.5 5h1v2h4v2h-1V8h-7v1h-1V7h4z"
            />
            <path
              v-else
              fill="none"
              stroke="currentColor"
              d="M7 1 13 4v6l-6 3-6-3V4zM1 4l6 3 6-3M7 7v6"
            /></svg
          >{{ row.name }}</span
        >
        <span v-if="row.value === null" class="value unknown" title="Version unknown"
          ><span aria-hidden="true">—</span
          ><span class="visually-hidden">Version unknown</span></span
        >
        <span v-else-if="row.value" class="value" :class="row.style">{{ row.value }}</span>
      </li>
    </ul>
  </div>
</template>
