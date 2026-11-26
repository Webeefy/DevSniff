<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { detectPage } from "@/content/detectPage";
import { readWordPressVersion } from "@/content/readWordPressVersion";
import { getCachedReactVersion, type ReactVersionLookup } from "@/reactVersionCache";
import type { DevStack } from "@/types/types";

const technologyGroups = [
  {
    label: "Frameworks",
    items: [["vue", "Vue"], ["nuxt", "Nuxt"], ["react", "React"], ["next", "Next.js"], ["angular", "Angular"], ["angularjs", "AngularJS"], ["astro", "Astro"], ["sveltekit", "SvelteKit"]],
  },
  { label: "Libraries", items: [["jquery", "jQuery"], ["bootstrap", "Bootstrap"], ["alpine", "Alpine.js"], ["htmx", "htmx"], ["gsap", "GSAP"]] },
  { label: "CMS", items: [["wordpress", "WordPress"], ["joomla", "Joomla"], ["drupal", "Drupal"], ["bitrix", "1C-Bitrix"], ["ghost", "Ghost"]] },
  { label: "E-commerce", items: [["shopify", "Shopify"], ["woocommerce", "WooCommerce"]] },
  { label: "Page builders", items: [["elementor", "Elementor"], ["wix", "Wix"], ["squarespace", "Squarespace"], ["tilda", "Tilda"], ["webflow", "Webflow"]] },
  {
    label: "Analytics",
    items: [["gtm", "Google Tag Manager"], ["ga4", "Google Analytics 4"], ["metrica", "Yandex.Metrica"], ["metaPixel", "Meta Pixel"], ["clarity", "Microsoft Clarity"]],
  },
] as const;

const scanTimeoutMs = 1200;
const retryDelayMs = 200;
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
} satisfies Record<string, { title: string; mark: string; detail?: string }>;
type ScanError = Exclude<keyof typeof scanStatuses, "scanning" | "empty">;

const devStack = ref<DevStack | null>(null);
const loading = ref(true);
const checkingReactVersion = ref(false);
const reactFallbackVersion = ref<string | null>(null);
const checkingWordPressVersion = ref(false);
const wordPressFallbackVersion = ref<string | null>(null);
const error = ref<ScanError | null>(null);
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
        const fallback = id === "react"
          ? { version: reactFallbackVersion.value, checking: checkingReactVersion.value }
          : id === "wordpress"
            ? { version: wordPressFallbackVersion.value, checking: checkingWordPressVersion.value }
            : undefined;
        return [{
          id,
          name,
          version: typeof item === "object" ? item.version : fallback?.version,
          checkingVersion: item === true && fallback?.checking,
        }];
      }),
    }))
    .filter(({ items }) => items.length > 0);
});

const scanState = computed(() => {
  if (loading.value) return "scanning";
  if (error.value) return error.value;
  return detectedGroups.value.length ? null : "empty";
});
const scanStatus = computed<{ title: string; mark: string; detail?: string } | null>(() =>
  scanState.value ? scanStatuses[scanState.value] : null,
);

let tabId: number | undefined;
let pageChanged = false;

const markPageChanged = () => {
  pageChanged = true;
  devStack.value = null;
  error.value = "changed";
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
      error.value = "noTab";
      return;
    }

    tabId = tab.id;
    if (!tab.url) {
      error.value = "unavailable";
      return;
    }

    const pageUrl = new URL(tab.url);
    currentUrl.value = pageUrl.href;
    currentDomain.value = pageUrl.hostname || pageUrl.protocol;
    if (pageUrl.protocol !== "http:" && pageUrl.protocol !== "https:") {
      error.value = ["chrome:", "brave:", "about:", "chrome-extension:", "devtools:"].includes(pageUrl.protocol)
        ? "restricted"
        : "unavailable";
      return;
    }

    const deadline = performance.now() + scanTimeoutMs;
    let documentId: string | undefined;
    let requestedReactVersion = false;
    let requestedWordPressVersion = false;

    while (!pageChanged) {
      const [injection] = await chrome.scripting.executeScript({
        target: documentId ? { tabId, documentIds: [documentId] } : { tabId },
        world: "MAIN",
        injectImmediately: true,
        func: detectPage,
      });

      if (pageChanged) return;
      if (!injection?.result) {
        error.value = "failed";
        return;
      }

      const { stack, url } = injection.result;
      if (url !== pageUrl.href) {
        markPageChanged();
        return;
      }

      documentId = injection.documentId;
      if (stack.wordpress === true && !requestedWordPressVersion && documentId) {
        requestedWordPressVersion = true;
        checkingWordPressVersion.value = true;
        void chrome.scripting.executeScript({
          target: { tabId, documentIds: [documentId] },
          injectImmediately: true,
          func: readWordPressVersion,
          args: [url],
        }).then(([lookup]) => {
          if (!pageChanged) wordPressFallbackVersion.value = lookup?.result ?? null;
        }).catch(() => {}).finally(() => {
          checkingWordPressVersion.value = false;
        });
      }

      if (stack.react === true && !requestedReactVersion && documentId) {
        requestedReactVersion = true;
        const request: ReactVersionLookup = {
          type: "lookupReactVersion",
          tabId,
          documentId,
          url,
          delayMs: Math.max(0, deadline - performance.now()),
        };
        const cached = await getCachedReactVersion(request).catch(() => undefined);
        if (pageChanged) return;
        if (cached) {
          reactFallbackVersion.value = cached.version;
        } else {
          checkingReactVersion.value = true;
          void chrome.runtime.sendMessage<ReactVersionLookup, string | null>(request)
            .then((version) => {
              reactFallbackVersion.value = version;
            })
            .catch(() => {})
            .finally(() => {
              checkingReactVersion.value = false;
            });
        }
      }

      devStack.value = stack;
      if (detectedGroups.value.length > 0) loading.value = false;
      const remaining = deadline - performance.now();
      if (remaining <= 0) break;

      await new Promise((resolve) => setTimeout(resolve, Math.min(retryDelayMs, remaining)));
    }

  } catch {
    if (!pageChanged) error.value = "failed";
  } finally {
    loading.value = false;
  }
});

onUnmounted(() => {
  pageChanged = true;
  chrome.tabs.onUpdated.removeListener(onTabUpdated);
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

      <div v-else class="technology-groups" role="region" aria-label="Detected technologies" tabindex="0">
        <section v-for="group in detectedGroups" :key="group.label" class="technology-group">
          <h2>{{ group.label }}</h2>
          <ul class="technology-list">
            <li v-for="item in group.items" :key="item.id" class="technology-item">
              <span class="technology-name">{{ item.name }}</span>
              <span v-if="item.checkingVersion" class="version pending">Checking version…</span>
              <span v-else class="version" :class="{ exact: item.version }">
                {{ item.version ? `v${item.version}` : "Version unknown" }}
              </span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </main>
</template>
