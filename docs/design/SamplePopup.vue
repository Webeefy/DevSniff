<script setup lang="ts">
import ResultGroup from "./ResultGroup.vue";
import { computed } from "vue";
import { scans, type ScanState, type Scan } from "./samples";
const props = defineProps<{ state?: ScanState }>();
const scan = computed<Scan>(() => scans[props.state ?? "results"]);
</script>
<template>
  <div class="popup">
    <div class="popup-brand">
      <img class="pixel" src="/logo.svg" width="16" height="16" alt="" /><span>DevSniff</span>
    </div>
    <div class="page">
      <p class="domain" :title="scan.domain">{{ scan.domain }}</p>
      <p class="url" :title="scan.url">{{ scan.url }}</p>
    </div>
    <div :key="state" class="results">
      <div v-if="scan.status" class="status">
        <span class="status-mark" aria-hidden="true">{{ scan.status.mark }}</span>
        <p>{{ scan.status.message }}</p>
        <p v-if="scan.status.detail" class="status-detail">{{ scan.status.detail }}</p>
        <div v-if="state === 'scanning'" class="status-meter" aria-hidden="true"></div>
      </div>
      <ResultGroup v-for="group in scan.groups" :key="group.name" :group="group" />
    </div>
  </div>
</template>
