<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import { detectPage } from "@/content/detectPage";
import type { DevStack, StackItem } from "@/types/types";

const scanTimeoutMs = 1200;
const retryDelayMs = 200;
const devStack = ref<DevStack | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);
const currentUrl = ref("");
const currentDomain = ref("");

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

      const remaining = deadline - performance.now();
      if (stack.vue || remaining <= 0) {
        devStack.value = stack;
        return;
      }

      documentId = injection.documentId;
      await new Promise((resolve) => setTimeout(resolve, Math.min(retryDelayMs, remaining)));
    }
  } catch {
    if (!pageChanged) error.value = "Could not inspect this page.";
  } finally {
    loading.value = false;
  }
});

onUnmounted(() => {
  pageChanged = true;
  chrome.tabs.onUpdated.removeListener(onTabUpdated);
});

const formatVersion = (item: StackItem): string => {
  if (item === false) return "Not detected";
  if (item === true) return "Detected (version unknown)";
  return `v${item.version}`;
};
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

    <div v-else-if="devStack && (devStack.vue || devStack.nuxt)" class="frameworks" role="status">
      <div class="framework-item">
        <span class="label">Vue:</span>
        <span class="value" :class="{ detected: devStack.vue }">{{
          formatVersion(devStack.vue)
        }}</span>
      </div>

      <div class="framework-item">
        <span class="label">Nuxt:</span>
        <span class="value" :class="{ detected: devStack.nuxt }">{{
          formatVersion(devStack.nuxt)
        }}</span>
      </div>
    </div>

    <div v-else class="status" role="status">
      <p>No framework detected on this page.</p>
    </div>
  </div>
</template>

<style scoped>
.container {
  padding: 16px;
  width: 300px;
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

.frameworks {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.framework-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  background: var(--color-bg-elevated);
  border-radius: 6px;
  border-left: 3px solid var(--color-accent);
  font-size: 14px;
}

.framework-item .label {
  font-weight: 600;
  color: var(--color-text-primary);
}

.framework-item .value {
  color: var(--color-text-secondary);
  font-family: monospace;
  font-size: 12px;
}

.framework-item .value.detected {
  color: var(--color-success);
  font-weight: 600;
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
