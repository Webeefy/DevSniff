<script setup lang="ts">
import DevSniffPopup from "../../shared/popup/DevSniffPopup.vue";
import { icons, palette, type palettes } from "./themes";
import { scans, type ScanState } from "./samples";
defineProps<{ state?: ScanState; hideIcons?: boolean; theme?: keyof typeof palettes }>();
function focusTheme() {
  document.querySelector<HTMLElement>(".preview-controls button")?.focus();
}
</script>
<template>
  <DevSniffPopup
    :open-settings="state ? focusTheme : undefined"
    :icons="icons && !hideIcons"
    :theme="theme ?? palette"
    :scan="scans[state ?? 'results']"
  />
</template>
