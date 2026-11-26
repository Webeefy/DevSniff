<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { detectPage } from "@/content/detectPage";
import { readWordPressVersion } from "@/content/readWordPressVersion";
import { getPublicIp, lookupNetwork, requestNetworkLookupPermission, type Network } from "@/networkLookup";
import { getCachedReactVersion, withoutFragment, type ReactVersionLookup } from "@/reactVersionCache";
import { getCachedServerHosting, serverHostingKey, type CachedServerHosting, type ServerHosting } from "@/serverHosting";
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
const networkLookupTimeoutMs = 5000;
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
const serverHosting = ref<ServerHosting>();
const networks = ref<Network[] | null>(null);
const lookingUpNetwork = ref(false);
const networkLookupError = ref("");
const publicIp = computed(() => getPublicIp(serverHosting.value?.ip));
const loading = ref(true);
const checkingReactVersion = ref(false);
const reactFallbackVersion = ref<string | null>(null);
const checkingWordPressVersion = ref(false);
const wordPressFallbackVersion = ref<string | null>(null);
const error = ref<ScanError | null>(null);
const currentUrl = ref("");
const currentDomain = ref("");

interface TechnologyItem {
  id: string;
  name: string;
  version?: string | null;
  checkingVersion?: boolean;
  source?: string;
}

interface TechnologyGroup {
  label: string;
  items: TechnologyItem[];
  remoteIp?: string;
}

const detectedGroups = computed(() => {
  const stack = devStack.value;
  if (!stack) return [];

  const groups: TechnologyGroup[] = technologyGroups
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
  const server = serverHosting.value;
  if (server && (server.items.length || server.ip)) {
    groups.push({ label: "Server & Hosting", items: server.items, remoteIp: server.ip });
  }
  return groups;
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
let documentId: string | undefined;
let pageChanged = false;
let networkLookupController: AbortController | undefined;

function showServerHosting(server: CachedServerHosting | undefined) {
  if (pageChanged || !server || server.documentId !== documentId) return;
  serverHosting.value = server;
  if ((server.items.length || server.ip) && devStack.value) loading.value = false;
}

const onStorageChanged: Parameters<typeof chrome.storage.onChanged.addListener>[0] = (changes, area) => {
  if (area === "session" && tabId !== undefined && documentId && serverHostingKey(tabId) in changes) {
    void getCachedServerHosting(tabId, documentId).then(showServerHosting).catch(() => {});
  }
};

async function onNetworkLookup() {
  const ip = publicIp.value;
  if (!ip || pageChanged || lookingUpNetwork.value) return;

  lookingUpNetwork.value = true;
  networkLookupError.value = "";
  try {
    const granted = await requestNetworkLookupPermission();
    if (pageChanged) return;
    if (!granted) {
      networkLookupError.value = "IP sharing permission is required.";
      return;
    }

    const controller = new AbortController();
    networkLookupController = controller;
    const timeout = setTimeout(() => controller.abort(), networkLookupTimeoutMs);
    try {
      const result = await lookupNetwork(ip, controller.signal);
      if (!pageChanged) networks.value = result;
    } finally {
      clearTimeout(timeout);
      networkLookupController = undefined;
    }
  } catch {
    if (!pageChanged) networkLookupError.value = "Could not look up the network.";
  } finally {
    lookingUpNetwork.value = false;
  }
}

const markPageChanged = () => {
  pageChanged = true;
  networkLookupController?.abort();
  devStack.value = null;
  serverHosting.value = undefined;
  error.value = "changed";
  loading.value = false;
};

const onTabUpdated: Parameters<typeof chrome.tabs.onUpdated.addListener>[0] = (
  updatedTabId,
  change,
) => {
  if (updatedTabId !== tabId || pageChanged || !change.url) return;
  if (withoutFragment(change.url) !== withoutFragment(currentUrl.value)) {
    markPageChanged();
  } else {
    currentUrl.value = change.url;
  }
};

const onNavigationCommitted: Parameters<typeof chrome.webNavigation.onCommitted.addListener>[0] = (page) => {
  // Chromium can report "loading" for fragment changes too. A commit identifies a new document.
  if (page.tabId === tabId && page.frameId === 0 &&
    (page.documentLifecycle === undefined || page.documentLifecycle === "active")) {
    markPageChanged();
  }
};

onMounted(async () => {
  chrome.tabs.onUpdated.addListener(onTabUpdated);
  chrome.webNavigation.onCommitted.addListener(onNavigationCommitted);
  chrome.storage.onChanged.addListener(onStorageChanged);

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

    const scanUrl = withoutFragment(pageUrl.href);
    const deadline = performance.now() + scanTimeoutMs;
    let requestedReactVersion = false;
    let requestedWordPressVersion = false;
    let checkedServerHosting = false;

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
      if (withoutFragment(url) !== scanUrl) {
        markPageChanged();
        return;
      }

      documentId = injection.documentId;
      if (documentId && !checkedServerHosting) {
        checkedServerHosting = true;
        void getCachedServerHosting(tabId, documentId).then(showServerHosting).catch(() => {});
      }
      if (stack.wordpress === true && !requestedWordPressVersion && documentId) {
        requestedWordPressVersion = true;
        checkingWordPressVersion.value = true;
        void chrome.scripting.executeScript({
          target: { tabId, documentIds: [documentId] },
          injectImmediately: true,
          func: readWordPressVersion,
          args: [scanUrl],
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
          url: scanUrl,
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
  networkLookupController?.abort();
  chrome.tabs.onUpdated.removeListener(onTabUpdated);
  chrome.webNavigation.onCommitted.removeListener(onNavigationCommitted);
  chrome.storage.onChanged.removeListener(onStorageChanged);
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
              <span v-if="item.source" class="version">{{ item.source }}</span>
              <span v-else-if="item.checkingVersion" class="version pending">Checking version…</span>
              <span v-else class="version" :class="{ exact: item.version }">
                {{ item.version ? `v${item.version}` : "Version unknown" }}
              </span>
            </li>
            <li v-if="group.remoteIp" class="technology-item">
              <span class="technology-name">Remote IP</span>
              <span class="version exact">{{ group.remoteIp }}</span>
            </li>
            <li v-if="group.remoteIp && networks?.length" class="technology-item">
              <span class="technology-name">Network</span>
              <div class="version network-results">
                <div v-for="network in networks" :key="network.asn">
                  <span v-if="network.holder" class="exact">{{ network.holder }}</span>
                  <span>{{ network.asn }}</span>
                </div>
              </div>
            </li>
            <li v-else-if="group.remoteIp && networks" class="technology-item">
              <span class="technology-name">Network</span>
              <span class="version">No network found</span>
            </li>
            <li v-else-if="group.remoteIp && publicIp" class="network-lookup">
              <button
                type="button"
                class="network-button"
                aria-describedby="network-lookup-disclosure"
                :disabled="lookingUpNetwork"
                @click="onNetworkLookup"
              >{{ lookingUpNetwork ? "Looking up…" : "Look up network" }}</button>
              <span id="network-lookup-disclosure">Sends this IP to RIPEstat.</span>
              <p v-if="networkLookupError">{{ networkLookupError }}</p>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </main>
</template>
