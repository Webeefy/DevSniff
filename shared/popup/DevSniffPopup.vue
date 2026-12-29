<script setup lang="ts">
import WindowLogo from "../WindowLogo.vue";
import PopupSurface from "./PopupSurface.vue";
import ResultGroup from "./ResultGroup.vue";
import type { Palette, PopupScan } from "./types";
withDefaults(defineProps<{ scan: PopupScan; theme?: Palette; icons?: boolean }>(), {
  icons: true,
  theme: "devsniff",
});
</script>
<template>
  <PopupSurface :theme="theme">
    <div class="popup-brand">
      <WindowLogo :size="16" :color="theme === 'minimal' ? 'Neutral' : undefined" /><span
        >DevSniff</span
      >
    </div>
    <div v-if="scan.url" class="page">
      <p class="domain" :title="scan.domain">{{ scan.domain }}</p>
      <p class="url" :title="scan.url">{{ scan.url }}</p>
    </div>
    <div
      class="results"
      aria-live="polite"
      :role="scan.groups?.length ? 'region' : undefined"
      :aria-label="scan.groups?.length ? 'Detected technologies' : undefined"
      :tabindex="scan.groups?.length ? 0 : undefined"
    >
      <div v-if="scan.status" class="status" :class="{ empty: scan.status.kind === 'empty' }">
        <span class="status-mark" aria-hidden="true">{{ scan.status.mark }}</span>
        <p>{{ scan.status.message }}</p>
        <p v-if="scan.status.detail" class="status-detail">{{ scan.status.detail }}</p>
        <div v-if="scan.status.kind === 'scanning'" class="status-meter" aria-hidden="true"></div>
      </div>
      <ResultGroup v-for="group in scan.groups" :key="group.name" :group="group" :icons="icons" />
    </div>
  </PopupSurface>
</template>

<style scoped lang="scss">
p {
  margin: 0;
}
.popup-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 13px;
  background: var(--popup-brand);
  color: var(--popup-brand-ink, var(--popup-ink));
  border-bottom: 1px solid var(--popup-divider);
  font-size: 13px;
  font-weight: 700;
}
.page {
  padding: 12px 13px 10px;
}
.domain,
.url {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.domain {
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.045em;
}
.url {
  margin-top: 2px;
  color: var(--popup-muted);
  font-size: 12px;
}
.results {
  max-height: 440px;
  overflow-y: auto;
  padding: 0 13px 12px;
}
.status {
  display: grid;
  grid-template-columns: 12px minmax(0, 1fr);
  gap: 4px 8px;
  min-height: 68px;
  border-top: 1px dashed var(--popup-rule);
  padding-block: 10px 4px;
}
.status.empty {
  min-height: 48px;
}
.status-mark {
  color: var(--accent);
}
.status-detail,
.status-meter {
  grid-column: 2;
}
.status-detail {
  color: var(--popup-muted);
  font-size: 12px;
}
.status-meter {
  height: 2px;
  overflow: hidden;
  margin-top: 4px;
  background: var(--popup-rule);
}
.status-meter::before {
  content: "";
  display: block;
  width: 25%;
  height: 100%;
  background: var(--accent);
}
@media (prefers-reduced-motion: no-preference) {
  .status-meter::before {
    animation: scan 1.5s ease-in-out infinite alternate;
  }
}
@keyframes scan {
  to {
    transform: translateX(300%);
  }
}
</style>
