<script setup lang="ts">
import { Moon, Sun } from "@lucide/vue";
function toggle() {
  const root = document.documentElement;
  const current =
    root.dataset.theme ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  root.dataset.theme = current === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("devsniff-theme", root.dataset.theme);
  } catch {
    /* Storage is optional. */
  }
}
</script>
<template>
  <button type="button" aria-label="Switch light or dark theme" @click="toggle">
    <Moon class="moon" :size="22" aria-hidden="true" />
    <Sun class="sun" :size="22" aria-hidden="true" />
  </button>
</template>
<style scoped lang="scss">
button {
  color: inherit;
  background: transparent;
  cursor: pointer;
  border: none;
  padding: 8px;
  display: grid;
  place-items: center;
  .moon {
    display: var(--moon);
  }
  .sun {
    display: var(--sun);
  }
}
</style>
