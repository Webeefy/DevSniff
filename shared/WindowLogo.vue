<script setup lang="ts">
import { useId } from "vue";

defineProps<{ size: number; color?: "Green" | "Neutral"; src?: string }>();
const radius = 2.75;
const inside = useId();
</script>
<template>
  <svg
    class="window-logo"
    :class="{ green: color !== 'Neutral' }"
    :width="size"
    :height="size"
    viewBox="0 0 16 16"
    aria-hidden="true"
  >
    <defs>
      <clipPath :id="inside">
        <rect x="1" y="1" width="14" height="14" :rx="radius - 1" />
      </clipPath>
    </defs>
    <rect width="16" height="16" :rx="radius" fill="var(--frame)" />
    <g :clip-path="'url(#' + inside + ')'">
      <rect width="16" height="16" fill="var(--bar)" />
      <g fill="var(--indicator)">
        <circle cx="3.3" cy="2.5" r=".7" />
        <circle cx="5.55" cy="2.5" r=".7" />
        <rect x="9.75" y="1.95" width="3.6" height="1.1" rx=".55" />
      </g>
      <rect y="4" width="16" height="12" fill="#f5f1e4" />
      <!-- Only the page area of each existing toolbar SVG supplies the technology mark. -->
      <svg v-if="src" x="1" y="4" width="14" height="11" overflow="hidden">
        <image :href="src" x="-1" y="-4" width="16" height="16" />
      </svg>
      <path
        v-else
        fill="none"
        stroke="var(--bar)"
        stroke-width="1.333333"
        stroke-linecap="round"
        d="M3.333333 7.666667H12M3.333333 11.333333H8.666667"
      />
    </g>
  </svg>
</template>
<style scoped lang="scss">
.window-logo {
  --frame: #64625f;
  --bar: #252525;
  --indicator: #f5f1e4;
  flex: none;
  display: block;
}
.green {
  --frame: #50674d;
  --bar: #233529;
  --indicator: #c9ef9c;
}
@media (prefers-reduced-motion: no-preference) {
  .window-logo [fill] {
    transition: fill 200ms ease;
  }
  .window-logo [stroke] {
    transition: stroke 200ms ease;
  }
}
</style>
