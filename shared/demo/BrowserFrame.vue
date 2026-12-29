<script setup lang="ts">
import { ChevronLeft, ChevronRight, RotateCw, LockKeyhole, Globe } from "@lucide/vue";
import DemoSidebar from "./DemoSidebar.vue";

defineProps<{
  address: string;
  theme?: "light" | "dark" | "sage";
  activeTab?: string;
  tabs?: [string, string][];
  responsive?: boolean;
}>();
const emit = defineEmits<{ select: [index: number] }>();
</script>
<template>
  <div class="browser" :class="{ responsive, 'toolbar-only': !$slots.default }" :data-theme="theme">
    <div class="traffic" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="browser-toolbar">
      <div v-if="$slots.default" class="navigation" aria-hidden="true">
        <ChevronLeft :size="20" /><ChevronRight :size="20" /><RotateCw :size="16" />
      </div>
      <div class="address">
        <Globe v-if="address.startsWith('http:')" :size="14" aria-hidden="true" />
        <LockKeyhole v-else :size="14" aria-hidden="true" />
        {{ address }}
      </div>
      <slot name="extension" />
    </div>
    <DemoSidebar
      v-if="tabs"
      :tabs="tabs"
      :active-tab="activeTab"
      :responsive="responsive"
      @select="emit('select', $event)"
    />
    <div v-if="$slots.default" class="canvas" :class="{ wide: !tabs }">
      <slot />
      <slot name="popup" />
    </div>
  </div>
</template>
<style scoped lang="scss">
.browser {
  --frame-bg: light-dark(#e2e5df, #303734);
  --frame-ink: light-dark(#343935, #ebefec);
  --frame-border: light-dark(#aeb8ab, #59655f);
  --frame-dots: light-dark(#7d8b7c, #98a99e);
  --frame-tools: light-dark(#565e57, #d2dad6);
  --frame-address: light-dark(#f5f6f2, #202523);
  --frame-active: light-dark(#fffffff0, #47504e);
  --frame-page: #f7f5ef;
  position: relative;
  display: grid;
  grid-template-columns: 18% 1fr;
  grid-template-rows: 64px auto;
  background: var(--frame-bg);
  color: var(--frame-ink);
  border-radius: 22px;
  border: 1px solid var(--frame-border);
  box-shadow:
    inset 0 1px 1px light-dark(#fff, #ffffff15),
    0 30px 60px -22px #192a1d47,
    0 5px 14px #25341d12;
  padding: 0 11px 11px 0;
}
.traffic {
  display: flex;
  align-items: center;
  padding-left: 24px;
  gap: 8px;
}
.traffic i {
  width: 12px;
  height: 12px;
  background: var(--frame-dots);
  border-radius: 50%;
}
.browser[data-theme="light"] {
  color-scheme: light;
}
.browser[data-theme="dark"] {
  color-scheme: dark;
}
.browser[data-theme="sage"] {
  color-scheme: light;
  --frame-bg: #e0e7d8;
  --frame-ink: #303d31;
  --frame-border: #96a88f;
  --frame-dots: #72836d;
  --frame-tools: #52654e;
  --frame-address: #f7f8f2;
  --frame-active: #c6d6bd;
  --frame-page: #eff1e7;
}
.canvas {
  background: var(--frame-page);
  position: relative;
  border-radius: 13px;
  overflow: hidden;
  min-width: 0;
}
.canvas.wide {
  grid-column: 1 / -1;
  margin-left: 11px;
}
.browser-toolbar,
.navigation,
.address {
  display: flex;
  align-items: center;
}
.navigation {
  gap: 6px;
}
.browser-toolbar {
  gap: 20px;
  padding: 0 10px 0 4px;
  color: var(--frame-tools);
}
.address {
  flex: 1;
  justify-content: center;
  gap: 7px;
  background: var(--frame-address);
  border-radius: 10px;
  height: 36px;
  font: 13px var(--mono);
}
.toolbar-only {
  grid-template-columns: auto 1fr;
  grid-template-rows: 1fr;
  padding: 0 14px 0 0;
  gap: 24px;
}
.toolbar-only .address {
  font-size: 19px;
  height: 54px;
  gap: 10px;
}
.toolbar-only .address svg {
  width: 18px;
  height: 18px;
}
@media (max-width: 980px) {
  .browser.responsive {
    display: flex;
    flex-direction: column;
    padding: 9px;
    border-radius: 18px;
    .traffic {
      display: none;
    }
    .browser-toolbar {
      padding: 4px 10px 12px;
    }
  }
}
@media (max-width: 700px) {
  .browser.responsive {
    padding: 7px;
    border-radius: 16px;
    .navigation {
      display: none;
    }
    .browser-toolbar {
      padding: 1px 3px 7px 8px;
      gap: 10px;
    }
    .canvas {
      height: var(--canvas-height, auto);
    }
  }
}
</style>
