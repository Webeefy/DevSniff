<script setup lang="ts">
import type { Appearance } from "../appearance";
import { Settings } from "@lucide/vue";
import WindowLogo from "../WindowLogo.vue";
import PopupSurface from "./PopupSurface.vue";
import ResultGroup from "./ResultGroup.vue";
import type { Palette, PopupScan } from "./types";
withDefaults(
  defineProps<{
    scan: PopupScan;
    scheme?: Appearance["scheme"];
    theme?: Palette;
    icons?: boolean;
    openSettings?: () => void;
  }>(),
  {
    icons: true,
    scheme: "inherit",
    openSettings: undefined,
    theme: "devsniff",
  },
);
</script>
<template>
  <PopupSurface :theme="theme" :data-scheme="scheme">
    <div class="popup-brand">
      <WindowLogo :size="16" :color="theme === 'minimal' ? 'Neutral' : undefined" /><span
        >DevSniff</span
      >
      <button
        v-if="openSettings"
        class="open-settings"
        type="button"
        aria-label="Settings"
        title="Settings"
        @click="openSettings"
      >
        <Settings :size="16" aria-hidden="true" />
      </button>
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

// Keep these in CSS so the build can transform light-dark() for older browsers.
[data-scheme="light"] {
  color-scheme: light;
}
[data-scheme="dark"] {
  color-scheme: dark;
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
.open-settings {
  display: grid;
  place-items: center;
  margin: -6px -6px -6px auto;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--popup-muted);
  cursor: pointer;
  &:hover,
  &:focus-visible {
    color: var(--popup-ink);
    background: var(--popup-divider);
  }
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
  .popup-brand,
  .open-settings,
  .url,
  .status,
  .status-mark,
  .status-detail,
  .status-meter,
  .status-meter::before {
    transition:
      background-color var(--palette-transition),
      border-color var(--palette-transition),
      color var(--palette-transition);
  }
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
