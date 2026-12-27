<script setup lang="ts">
import { computed } from "vue";
import { groupTechnologies } from "./technologyGroups";
import { usePageScan, type ScanError } from "./usePageScan";

const scanStatuses = {
  scanning: { title: "Scanning page…", mark: ">" },
  empty: { title: "No supported technologies found", mark: "–" },
  restricted: {
    title: "Browser page restricted",
    mark: "!",
    detail: "Extensions can’t inspect internal browser pages.",
  },
  unavailable: {
    title: "This page can’t be inspected",
    mark: "!",
    detail: "Open an HTTP or HTTPS page to scan it.",
  },
  noTab: { title: "Could not identify the active tab", mark: "!" },
  failed: { title: "Could not inspect this page", mark: "!" },
  changed: {
    title: "The page changed",
    mark: "!",
    detail: "Reopen DevSniff to inspect it.",
  },
} satisfies Record<
  ScanError | "scanning" | "empty",
  { title: string; mark: string; detail?: string }
>;

const { devStack, serverHosting, versions, loading, error, currentUrl, currentDomain } =
  usePageScan();

const detectedGroups = computed(() =>
  groupTechnologies(devStack.value, serverHosting.value, versions),
);
const scanStatus = computed<{ title: string; mark: string; detail?: string } | null>(() => {
  if (loading.value) return scanStatuses.scanning;
  if (error.value) return scanStatuses[error.value];
  return detectedGroups.value.length ? null : scanStatuses.empty;
});
</script>

<template>
  <main class="popup">
    <header>
      <div class="brand">
        <img src="/logo.svg" width="16" height="16" alt="" />
        <h1>DevSniff</h1>
      </div>

      <div v-if="currentUrl" class="page">
        <p class="domain" :title="currentDomain">{{ currentDomain }}</p>
        <p class="url" :title="currentUrl">{{ currentUrl }}</p>
      </div>
    </header>

    <div class="content" aria-live="polite">
      <div v-if="scanStatus" class="status">
        <span class="status-mark" :class="{ highlighted: loading || error }" aria-hidden="true">
          {{ scanStatus.mark }}
        </span>
        <p class="status-title">{{ scanStatus.title }}</p>
        <p v-if="scanStatus.detail" class="status-detail">{{ scanStatus.detail }}</p>
        <div v-if="loading" class="status-meter" aria-hidden="true"></div>
      </div>

      <div
        v-else
        class="technology-groups"
        role="region"
        aria-label="Detected technologies"
        tabindex="0"
      >
        <section v-for="group in detectedGroups" :key="group.label" class="technology-group">
          <h2>{{ group.label }}</h2>
          <ul class="technology-list">
            <li v-for="item in group.items" :key="item.id" class="technology-item">
              <span class="technology-name">{{ item.name }}</span>
              <span v-if="item.source" class="version">{{ item.source }}</span>
              <span v-else-if="item.checkingVersion" class="version pending"
                >Checking version…</span
              >
              <span v-else class="version" :class="{ exact: item.version }">
                {{ item.version ? `v${item.version}` : "Version unknown" }}
              </span>
            </li>
            <li v-if="group.remoteIp" class="technology-item">
              <span
                class="technology-name"
                title="IP reported by the browser for the connection, which may be a proxy."
                >Connection IP</span
              >
              <span class="version exact">{{ group.remoteIp }}</span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </main>
</template>
