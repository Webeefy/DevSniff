<script setup lang="ts">
import { ChevronLeft, ChevronRight, RotateCw, LockKeyhole } from "@lucide/vue";
import TechnologyIcon from "../TechnologyIcon.vue";
import WindowLogo from "../WindowLogo.vue";
import type { Palette } from "../popup/types";
defineProps<{ domain: string; palette: Palette }>();
const open = defineModel<boolean>("open", { required: true });
</script>
<template>
  <div class="toolbar">
    <div class="navigation" aria-hidden="true">
      <ChevronLeft :size="20" /><ChevronRight :size="20" /><RotateCw :size="16" />
    </div>
    <div class="address"><LockKeyhole :size="14" />{{ domain }}</div>
    <button
      type="button"
      class="extension"
      aria-label="DevSniff demo results"
      :aria-expanded="open"
      @click="open = !open"
    >
      <WindowLogo :size="22" :color="palette === 'minimal' ? 'Neutral' : 'Green'" />
      <TechnologyIcon class="mark" name="react" />
    </button>
  </div>
</template>
<style scoped lang="scss">
.toolbar,
.navigation,
.address {
  display: flex;
  align-items: center;
}
.navigation {
  gap: 6px;
}
.toolbar {
  gap: 20px;
  padding: 0 10px 0 4px;
  color: light-dark(#565e57, #d2dad6);
}
.address {
  flex: 1;
  justify-content: center;
  gap: 7px;
  background: light-dark(#f5f6f2, #202523);
  border-radius: 10px;
  height: 36px;
  font: 13px var(--mono);
}
.extension {
  position: relative;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition:
    background-color 140ms ease,
    box-shadow 140ms ease;
  @media (hover: hover) {
    &:hover {
      background: light-dark(#ffffff80, #ffffff10);
    }
    &[aria-expanded="true"]:hover {
      background: light-dark(#fff, #54615e);
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    transition-property: background-color, box-shadow, transform;
    &:active {
      transform: scale(0.92);
    }
  }
  &[aria-expanded="true"] {
    background: light-dark(#fffffff0, #47504e);
    box-shadow: 0 1px 3px #0001;
  }
}
.extension .mark {
  position: absolute;
  width: 18px;
  height: 14px;
  background: #f5f1e4;
  top: 13px;
  fill: #087ea4;
}
@media (min-width: 701px) and (max-width: 980px) {
  .toolbar {
    padding: 4px 10px 12px;
  }
}
@media (max-width: 700px) {
  .navigation {
    display: none;
  }
  .toolbar {
    padding: 1px 3px 7px 8px;
    gap: 10px;
  }
}
</style>
