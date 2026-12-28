<script setup lang="ts">
import DevSniffPopup from "../../shared/popup/DevSniffPopup.vue";
import { icons, palette, type palettes } from "./themes";
import { scans, type ScanState } from "./samples";
defineProps<{ state?: ScanState; hideIcons?: boolean; theme?: keyof typeof palettes }>();
</script>
<template>
  <DevSniffPopup
    :icons="icons && !hideIcons"
    :theme="theme ?? palette"
    :scan="scans[state ?? 'results']"
  />
</template>
