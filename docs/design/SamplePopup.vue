<script setup lang="ts">
import { palette, type palettes } from "./themes";
import WindowLogo from "./WindowLogo.vue";
import ResultGroup from "./ResultGroup.vue";
import { computed } from "vue";
import { scans, type ScanState, type Scan } from "./samples";
const props = defineProps<{ state?: ScanState; theme?: keyof typeof palettes }>();
const theme = computed(() => props.theme ?? palette.value);
const scan = computed<Scan>(() => scans[props.state ?? "results"]);
</script>
<template>
  <div class="popup" :data-palette="theme">
    <div class="popup-brand">
      <WindowLogo :size="16" :color="theme === 'minimal' ? 'Neutral' : undefined" /><span
        >DevSniff</span
      >
    </div>
    <div class="page">
      <p class="domain" :title="scan.domain">{{ scan.domain }}</p>
      <p class="url" :title="scan.url">{{ scan.url }}</p>
    </div>
    <div :key="state" class="results">
      <div v-if="scan.status" class="status" :class="{ empty: state === 'empty' }">
        <span class="status-mark" aria-hidden="true">{{ scan.status.mark }}</span>
        <p>{{ scan.status.message }}</p>
        <p v-if="scan.status.detail" class="status-detail">{{ scan.status.detail }}</p>
        <div v-if="state === 'scanning'" class="status-meter" aria-hidden="true"></div>
      </div>
      <ResultGroup v-for="group in scan.groups" :key="group.name" :group="group" />
    </div>
  </div>
</template>
