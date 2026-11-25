<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { detectPage } from "@/content/detectPage";
import { readReactVersion } from "@/content/readReactVersion";
import type { DevStack } from "@/types/types";

const technologyGroups = [
  {
    label: "Frameworks",
    items: [["vue", "Vue"], ["nuxt", "Nuxt"], ["react", "React"], ["next", "Next.js"], ["astro", "Astro"]],
  },
  { label: "Libraries", items: [["jquery", "jQuery"]] },
] as const;

const scanTimeoutMs = 1200;
const retryDelayMs = 200;
const toolbarIcons = {
  default: {
    16: chrome.runtime.getURL("logo-16.png"),
    32: chrome.runtime.getURL("logo-32.png"),
  },
  vue: {
    16: chrome.runtime.getURL("logo-vue-16.png"),
    32: chrome.runtime.getURL("logo-vue-32.png"),
  },
  react: {
    16: chrome.runtime.getURL("logo-react-16.png"),
    32: chrome.runtime.getURL("logo-react-32.png"),
  },
};
const devStack = ref<DevStack | null>(null);
const loading = ref(true);
const checkingReactVersion = ref(true);
const error = ref<string | null>(null);
const currentUrl = ref("");
const currentDomain = ref("");

const detectedGroups = computed(() => {
  const stack = devStack.value;
  if (!stack) return [];

  return technologyGroups
    .map(({ label, items }) => ({
      label,
      items: items.flatMap(([id, name]) => {
        const item = stack[id];
        if (!item) return [];
        return [{
          id,
          name,
          version: typeof item === "object" ? item.version : undefined,
          checkingVersion: id === "react" && item === true && checkingReactVersion.value,
        }];
      }),
    }))
    .filter(({ items }) => items.length > 0);
});

let tabId: number | undefined;
let pageChanged = false;

const markPageChanged = () => {
  pageChanged = true;
  devStack.value = null;
  error.value = "The page changed. Reopen DevSniff to inspect it.";
  loading.value = false;
};

const onTabUpdated: Parameters<typeof chrome.tabs.onUpdated.addListener>[0] = (
  updatedTabId,
  change,
) => {
  if (updatedTabId === tabId && (change.url !== undefined || change.status === "loading")) {
    markPageChanged();
  }
};

onMounted(async () => {
  chrome.tabs.onUpdated.addListener(onTabUpdated);

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id === undefined) {
      error.value = "Could not identify the active tab.";
      return;
    }

    tabId = tab.id;
    if (!tab.url) {
      error.value = "This page cannot be inspected.";
      return;
    }

    const pageUrl = new URL(tab.url);
    currentUrl.value = pageUrl.href;
    currentDomain.value = pageUrl.hostname;
    if (pageUrl.protocol !== "http:" && pageUrl.protocol !== "https:") {
      error.value = "This page cannot be inspected.";
      return;
    }

    const deadline = performance.now() + scanTimeoutMs;
    let documentId: string | undefined;
    let toolbarTechnology: "vue" | "react" | undefined;

    while (!pageChanged) {
      const [injection] = await chrome.scripting.executeScript({
        target: documentId ? { tabId, documentIds: [documentId] } : { tabId },
        world: "MAIN",
        injectImmediately: true,
        func: detectPage,
      });

      if (pageChanged) return;
      if (!injection?.result) {
        error.value = "Could not inspect this page.";
        return;
      }

      const { stack, url } = injection.result;
      if (url !== pageUrl.href) {
        markPageChanged();
        return;
      }

      devStack.value = stack;
      if (detectedGroups.value.length > 0) loading.value = false;

      const detectedTechnology = stack.vue ? "vue" : stack.react ? "react" : undefined;
      if (detectedTechnology && detectedTechnology !== toolbarTechnology && toolbarTechnology !== "vue") {
        const iconWasSet = await chrome.action.setIcon({ tabId, path: toolbarIcons[detectedTechnology] })
          .then(() => true, () => false);
        if (iconWasSet) toolbarTechnology = detectedTechnology;
      }

      const remaining = deadline - performance.now();
      documentId = injection.documentId;
      if (remaining <= 0) break;

      await new Promise((resolve) => setTimeout(resolve, Math.min(retryDelayMs, remaining)));
    }

    if (!pageChanged && !toolbarTechnology) {
      void chrome.action.setIcon({ tabId, path: toolbarIcons.default }).catch(() => {});
    }

    const stack = devStack.value;
    if (pageChanged || !documentId || stack?.react !== true) return;

    // This optional lookup may outlive the main scan. Keep its failures out of the popup status.
    const [injection] = await chrome.scripting.executeScript({
      target: { tabId, documentIds: [documentId] },
      injectImmediately: true,
      func: readReactVersion,
      args: [pageUrl.href],
    }).catch(() => []);
    if (!pageChanged && injection?.result) stack.react = { version: injection.result };
  } catch {
    if (!pageChanged) error.value = "Could not inspect this page.";
  } finally {
    loading.value = false;
    checkingReactVersion.value = false;
  }
});

onUnmounted(() => {
  pageChanged = true;
  chrome.tabs.onUpdated.removeListener(onTabUpdated);
});
</script>

<template>
  <div class="container">
    <h1>DevSniff</h1>

    <div class="url-info" v-if="currentUrl">
      <p class="url-label">Domain:</p>
      <p class="domain">{{ currentDomain }}</p>
      <p class="url-label">URL:</p>
      <p class="url" :title="currentUrl">{{ currentUrl }}</p>
    </div>

    <div v-if="loading" class="status loading" role="status">
      <p>Checking this page…</p>
    </div>

    <div v-else-if="error" class="status error" role="status">
      <p>{{ error }}</p>
    </div>

    <div v-else-if="detectedGroups.length" class="technology-groups" aria-live="polite">
      <section v-for="group in detectedGroups" :key="group.label">
        <h2>{{ group.label }}</h2>
        <ul class="technology-list">
          <li v-for="item in group.items" :key="item.id" class="technology-item">
            <span class="technology-name">{{ item.name }}</span>
            <span v-if="item.checkingVersion" class="version version-check">
              <span class="version-spinner" aria-hidden="true"></span>
              Checking version…
            </span>
            <span v-else class="version">{{ item.version ? `v${item.version}` : "Version unknown" }}</span>
          </li>
        </ul>
      </section>
    </div>

    <div v-else class="status" role="status">
      <p>No supported technologies detected on this page.</p>
    </div>
  </div>
</template>

<style scoped>
.container {
  padding: 16px;
  width: 300px;
  text-align: left;
  font-family: system-ui, -apple-system, sans-serif;
  background: var(--color-bg-main);
}

.url-info {
  margin-bottom: 12px;
  padding: 8px;
  background: var(--color-bg-elevated);
  border-radius: 4px;
  border-left: 3px solid var(--color-accent);
  font-size: 12px;
}

.url-label {
  margin: 0 0 2px 0;
  font-weight: 600;
  color: var(--color-text-secondary);
  font-size: 11px;
  text-transform: uppercase;
}

.domain {
  margin: 0 0 8px 0;
  color: var(--color-accent);
  font-family: monospace;
  font-size: 12px;
  font-weight: 600;
}

.url {
  margin: 0;
  color: var(--color-text-secondary);
  font-family: monospace;
  font-size: 10px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

h1 {
  margin: 0 0 16px 0;
  font-size: 18px;
  color: var(--color-accent);
  font-weight: 700;
}

.technology-groups {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

h2 {
  margin: 0 0 6px;
  color: var(--color-text-secondary);
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
}

.technology-list {
  margin: 0;
  padding: 0;
  background: var(--color-bg-elevated);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 6px;
  list-style: none;
}

.technology-item {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  padding: 8px 12px;
  font-size: 14px;
}

.technology-item + .technology-item {
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.technology-name {
  flex-shrink: 0;
  font-weight: 600;
}

.version {
  min-width: 0;
  color: var(--color-text-secondary);
  font: 12px monospace;
  text-align: right;
  overflow-wrap: anywhere;
}

.version-check {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.version-spinner {
  width: 10px;
  height: 10px;
  flex: none;
  border: 1px solid var(--color-text-secondary);
  border-top-color: var(--color-accent);
  border-radius: 50%;
}

@media (prefers-reduced-motion: no-preference) {
  .version-spinner {
    animation: version-spin 0.8s linear infinite;
  }
}

@keyframes version-spin {
  to {
    transform: rotate(360deg);
  }
}

.status {
  padding: 12px;
  background: var(--color-bg-elevated);
  border-radius: 6px;
  text-align: center;
  color: var(--color-text-secondary);
  font-size: 13px;
}

.status.loading {
  color: var(--color-accent);
}

.status.error {
  color: var(--color-error);
  background: rgba(255, 107, 107, 0.1);
}
</style>
