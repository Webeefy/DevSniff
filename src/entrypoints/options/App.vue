<script setup lang="ts">
import { Pin } from "@lucide/vue";
import WindowLogo from "../../../shared/WindowLogo.vue";
import DemoBrowser from "../../../shared/demo/DemoBrowser.vue";
import { useAppearance } from "../../appearance";
import { announcement } from "../../announcements";

const { appearance, save, error } = useAppearance();
const version = chrome.runtime.getManifest().version;
const welcome = location.hash === "#welcome";
const update = location.hash === "#updated" && announcement;
const firefox = location.protocol === "moz-extension:";
</script>

<template>
  <main>
    <header>
      <h1><WindowLogo :size="32" />{{ welcome ? "Welcome to DevSniff" : "DevSniff Settings" }}</h1>
      <p v-if="welcome" class="tip">
        <Pin :size="17" aria-hidden="true" />
        <span v-if="firefox"
          >Open Extensions, click the gear next to DevSniff and choose Pin to Toolbar.</span
        >
        <span v-else
          >Pin DevSniff from the Extensions menu to see technology icons as you browse.</span
        >
      </p>
      <p v-else-if="update"><strong>What’s new in {{ version }}</strong> · {{ update }}</p>
      <p v-else>Customize your popup. Changes save automatically.</p>
    </header>
    <DemoBrowser
      v-if="appearance"
      v-bind="appearance"
      @update:palette="save({ palette: $event })"
      @update:scheme="save({ scheme: $event })"
      @update:icons="save({ icons: $event })"
    />
    <p v-if="error" role="alert">{{ error }}</p>
    <footer>
      DevSniff v{{ version }}
      <a href="https://github.com/Webeefy/DevSniff" target="_blank" rel="noopener noreferrer"
        >GitHub</a
      >
      <a href="https://devsniff.webeefy.com/privacy/" target="_blank" rel="noopener noreferrer"
        >Privacy</a
      >
    </footer>
  </main>
</template>

<style lang="scss">
@use "../../../shared/tokens";
* {
  box-sizing: border-box;
}
body {
  margin: 0;
  color: var(--ink);
  background-color: var(--paper);
  --grid: color-mix(in srgb, var(--secondary) 6%, transparent);
  background-image:
    linear-gradient(var(--grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid) 1px, transparent 1px);
  background-size: 32px 32px;
  font:
    16px/1.5 system-ui,
    sans-serif;
}
</style>

<style scoped lang="scss">
main {
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 24px 0;
}
header,
footer,
p {
  text-align: center;
  color: var(--secondary);
}
header {
  margin: 0 auto 34px;
  padding: 0 16px;
}
h1,
.tip,
footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}
h1 {
  color: var(--ink);
  font-size: clamp(23px, 3vw, 36px);
  font-weight: 760;
  letter-spacing: -0.025em;
  margin: 0;
}
p {
  margin: 6px 0 0;
  font-size: 15px;
}
.tip {
  gap: 8px;
  max-width: 650px;
}
.tip svg {
  flex-shrink: 0;
}
figure {
  margin: 0;
}
footer {
  flex-wrap: wrap;
  gap: 8px 20px;
  margin-top: 32px;
  font: 13px var(--mono);
}
a {
  color: inherit;
  text-underline-offset: 4px;
}
@media (max-height: 780px) {
  main {
    padding: 14px 0;
  }
  header {
    margin-bottom: 22px;
  }
  footer {
    margin-top: 20px;
  }
}
</style>
