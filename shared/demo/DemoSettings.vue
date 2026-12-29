<script setup lang="ts">
import { Monitor, Moon, Sun } from "@lucide/vue";
import { computed, onMounted, onUnmounted, ref, useTemplateRef } from "vue";
import type { Appearance } from "../appearance";

const props = defineProps<{ landing?: boolean }>();

const palette = defineModel<Appearance["palette"]>("palette", { required: true });
const scheme = defineModel<Appearance["scheme"]>("scheme", { required: true });
const icons = defineModel<boolean>("icons", { required: true });
const panel = useTemplateRef("panel");
const pending = ref(false);
let observer: IntersectionObserver | undefined;
const siteScheme = ref<"light" | "dark">();
const selectedScheme = computed(() =>
  props.landing && scheme.value === "inherit" ? siteScheme.value : scheme.value,
);

function trackSiteScheme() {
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  function sync() {
    siteScheme.value = getComputedStyle(root).colorScheme === "dark" ? "dark" : "light";
  }
  sync();
  const theme = new MutationObserver(sync);
  theme.observe(root, { attributeFilter: ["data-theme"] });
  system.addEventListener("change", sync);
  return () => {
    theme.disconnect();
    system.removeEventListener("change", sync);
  };
}
let stopTracking: (() => void) | undefined;

onMounted(() => {
  if (!props.landing || !panel.value) return;
  stopTracking = trackSiteScheme();
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry) return;
      // Keep the controls visible when scrolling back from the catalog.
      pending.value = entry.boundingClientRect.top > 0 && entry.intersectionRatio < 0.9;
    },
    { threshold: [0, 0.9] },
  );
  observer.observe(panel.value);
});
onUnmounted(() => {
  observer?.disconnect();
  stopTracking?.();
});

const palettes = { devsniff: "DevSniff", minimal: "Minimal" };
const modes = [
  { value: "light", label: "Light popup", icon: Sun },
  { value: "dark", label: "Dark popup", icon: Moon },
] as const;
const schemes = props.landing
  ? modes
  : ([{ value: "inherit", label: "Match system appearance", icon: Monitor }, ...modes] as const);
</script>

<template>
  <figcaption ref="panel" class="settings" :class="{ pending }">
    <div role="group" aria-label="Popup palette">
      <button
        v-for="(label, value) in palettes"
        :key="value"
        type="button"
        :aria-pressed="palette === value"
        @click="palette = value"
      >
        {{ label }}
      </button>
    </div>
    <div role="group" aria-label="Popup appearance">
      <button
        v-for="mode in schemes"
        :key="mode.value"
        type="button"
        :title="mode.label"
        :aria-label="mode.label"
        :aria-pressed="selectedScheme === mode.value"
        @click="scheme = mode.value"
      >
        <component :is="mode.icon" :size="17" aria-hidden="true" />
      </button>
    </div>
    <button
      class="icons"
      type="button"
      role="switch"
      :aria-checked="icons"
      aria-label="Technology icons"
      @click="icons = !icons"
    >
      Icons <span></span>
    </button>
  </figcaption>
</template>

<style scoped lang="scss">
.settings,
.settings div,
button {
  display: flex;
  align-items: center;
  justify-content: center;
}
.settings {
  margin-top: 30px;
  gap: 18px;
  flex-wrap: wrap;
  color: var(--secondary);
}
.settings div {
  padding: 3px;
  border: 1px solid var(--line);
  border-radius: 11px;
}
button {
  background: transparent;
  border: none;
  color: inherit;
  font:
    600 14px system-ui,
    sans-serif;
  border-radius: 7px;
  padding: 0 10px;
  height: 34px;
  cursor: pointer;
  @media (prefers-reduced-motion: no-preference) {
    transition:
      background-color 150ms,
      color 150ms;
  }
  &:focus-visible {
    outline-color: var(--ink);
    outline-offset: 2px;
  }
  @media (hover: hover) {
    &:hover {
      background: var(--line);
    }
  }
  &[aria-pressed="true"] {
    background: var(--button);
    color: var(--button-text);
  }
}
.icons {
  gap: 9px;
  padding-inline: 5px;
  span {
    display: flex;
    background: var(--line);
    border-radius: 20px;
    padding: 3px;
    width: 34px;
    @media (prefers-reduced-motion: no-preference) {
      transition: background-color 160ms ease;
    }
    &::before {
      content: "";
      background: var(--ink);
      width: 14px;
      height: 14px;
      border-radius: 50%;
      @media (prefers-reduced-motion: no-preference) {
        transition:
          transform 160ms ease,
          background-color 160ms ease;
      }
    }
  }
  &[aria-checked="true"] span {
    background: var(--button);
    &::before {
      background: var(--button-text);
      transform: translateX(14px);
    }
  }
}
@media (max-height: 1000px) and (prefers-reduced-motion: no-preference) {
  .settings {
    transition:
      opacity 280ms ease-out,
      transform 320ms ease-out;
    &.pending:not(:focus-within) {
      opacity: 0;
      transform: translateY(10px);
      pointer-events: none;
    }
  }
}
@media (max-width: 540px) {
  .settings {
    margin-top: 24px;
    gap: 8px;
  }
  button {
    font-size: 13px;
    padding-inline: 6px;
  }
  .icons {
    padding-inline: 0;
    gap: 5px;
  }
}
</style>
