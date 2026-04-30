<script setup lang="ts">
import type { DevStack } from "@/types/types";
import { getDomain, getStorageKey } from "@/utils/storage";
import { ref, onMounted } from "vue";

const devStack = ref<DevStack | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);
const currentUrl = ref<string>("");
const currentDomain = ref<string>("");

/**
 * Retry storage query with exponential backoff
 * Tries up to 3 times with 200ms delays between retries
 * Returns the devStack or null if not found after retries
 */
const retryGetStorage = async (storageKey: string, maxRetries: number = 3): Promise<DevStack | null> => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const data = await chrome.storage.local.get(storageKey);
    
    if (data[storageKey]) {
      console.log(`[Popup] Found devStack on attempt ${attempt}:`, data[storageKey]);
      return data[storageKey];
    }

    // Wait before retrying (except on last attempt)
    if (attempt < maxRetries) {
      await new Promise(resolve => setTimeout(resolve, 200));
      console.log(`[Popup] Retry attempt ${attempt + 1}/${maxRetries}`);
    }
  }

  return null;
};

onMounted(async () => {
  try {
    // Get the active tab
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const activeTab = tabs[0];

    if (!activeTab?.url) {
      error.value = "Could not identify active tab";
      loading.value = false;
      return;
    }

    currentUrl.value = activeTab.url;
    const domain = getDomain(activeTab.url);

    console.log("[Popup] Current URL:", currentUrl.value, "Domain:", domain);
    
    if (!domain) {
      error.value = "Could not extract domain from URL";
      loading.value = false;
      return;
    }

    currentDomain.value = domain;
    const storageKey = getStorageKey(domain);

    // Retrieve devStack with retry logic
    const result = await retryGetStorage(storageKey);

    if (result) {
      devStack.value = result;
      console.log(`[Popup] DevStack retrieved for domain ${domain}:`, devStack.value);
    } else {
      error.value = "No framework detected on this page";
      console.log(`[Popup] No devStack found for domain ${domain} after retries`);
    }
  } catch (err) {
    error.value = "Failed to retrieve data";
    console.error("[Popup] Storage retrieval error:", err);
  } finally {
    loading.value = false;
  }
});

// Helper function to format the detected framework info
const formatVersion = (
  item: boolean | { version: string } | undefined,
): string => {
  if (item === undefined || item === false) return "Not detected";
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

    <div v-if="loading" class="status loading">
      <p>Loading...</p>
    </div>

    <div v-else-if="error" class="status error">
      <p>{{ error }}</p>
    </div>

    <div v-else-if="devStack" class="frameworks">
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

    <div v-else class="status">
      <p>No data available</p>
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
