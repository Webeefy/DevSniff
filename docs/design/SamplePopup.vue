<script setup lang="ts">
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
      <div v-for="group in scan.groups" :key="group.name" class="group">
        <h3>{{ group.name }}</h3>
        <ul>
          <li v-for="row in group.rows" :key="row.name" class="row">
            <span class="tech-name"
              ><svg class="tech-icon" aria-hidden="true">
                <use v-if="row.icon" :href="'#tech-' + row.icon" /></svg
              >{{ row.name }}</span
            >
            <span class="value" :class="row.style" :data-example="row.example">{{
              row.value
            }}</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
