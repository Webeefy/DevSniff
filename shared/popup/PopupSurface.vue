<script setup lang="ts">
import type { Palette } from "./types";
defineProps<{ theme?: Palette }>();
</script>
<template>
  <div class="popup" :data-palette="theme ?? 'devsniff'"><slot /></div>
</template>

<style scoped lang="scss">
.popup {
  --mono: ui-monospace, SFMono-Regular, Consolas, monospace;
  --accent: light-dark(#345c28, #c9ef9c);
  --popup-brand-ink: light-dark(#1d281e, #c9ef9c);
  --popup-surface: light-dark(#f9faf5, #191e1c);
  --popup-brand: light-dark(#e9eee2, #232e28);
  --popup-ink: light-dark(#1d281e, #edf2ed);
  --popup-edge: light-dark(#a7b3a3, #3f5046);
  --popup-divider: light-dark(#c6d0c0, #394a40);
  --popup-muted: light-dark(#526250, #a4b3a9);
  --popup-group: light-dark(#4b5c49, #b6c6ba);
  --popup-rule: light-dark(#a1ae9d, #46584d);
  --popup-value: light-dark(#415240, #cedbd1);
  --popup-shadow: light-dark(#283c2826, #00000038);
  width: 328px;
  align-self: start;
  overflow: hidden;
  background: var(--popup-surface);
  color: var(--popup-ink);
  border: 1px solid var(--popup-edge);
  border-radius: 8px;
  font: 14px/1.4 var(--mono);
  text-align: left;
  box-shadow: 0 12px 28px var(--popup-shadow);

  @media (prefers-reduced-motion: no-preference) {
    --palette-transition: 200ms ease;
    transition:
      background-color var(--palette-transition),
      border-color var(--palette-transition),
      color var(--palette-transition),
      box-shadow var(--palette-transition);
  }
}

.popup[data-palette="minimal"] {
  --accent: light-dark(#316926, #c9ef9c);
  --popup-brand-ink: var(--popup-ink);
  --popup-surface: light-dark(#fafafa, #222);
  --popup-brand: light-dark(#ededed, #2c2c2c);
  --popup-ink: light-dark(#242424, #f5f5f5);
  --popup-edge: light-dark(#ababab, #4b4b4b);
  --popup-divider: light-dark(#cdcdcd, #494949);
  --popup-muted: light-dark(#555, #bdbdbd);
  --popup-group: light-dark(#505050, #cbcbcb);
  --popup-rule: light-dark(#a7a7a7, #5a5a5a);
  --popup-value: light-dark(#494949, #d3d3d3);
  --popup-shadow: light-dark(#0002, #00000038);
}
</style>
