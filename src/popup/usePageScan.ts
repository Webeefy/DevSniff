import { onMounted, onUnmounted, reactive, ref } from "vue";
import { detectAnalytics } from "@/content/detectAnalytics";
import { detectSupplemental } from "@/content/detectSupplemental";
import { detectPage } from "@/content/detectPage";
import { readWordPressVersion } from "@/content/readWordPressVersion";
import {
  getCachedReactVersion,
  withoutFragment,
  type ReactVersionLookup,
} from "@/reactVersionCache";
import {
  getCachedServerHosting,
  serverHostingKey,
  type CachedServerHosting,
  type ServerHosting,
} from "@/serverHosting";
import type { DevStack } from "@/types/types";
import type { VersionLookup } from "./technologyGroups";

const scanTimeoutMs = 1200;
const retryDelayMs = 200;

export type ScanError = "restricted" | "unavailable" | "noTab" | "failed" | "changed";

export function usePageScan() {
  const devStack = ref<DevStack | null>(null);
  const serverHosting = ref<ServerHosting>();
  const versions = reactive<Record<"react" | "wordpress", VersionLookup>>({
    react: { version: null, checking: false },
    wordpress: { version: null, checking: false },
  });
  const loading = ref(true);
  const error = ref<ScanError | null>(null);
  const currentUrl = ref("");
  const currentDomain = ref("");

  let tabId: number | undefined;
  let documentId: string | undefined;
  let pageChanged = false;

  function showServerHosting(server: CachedServerHosting | undefined) {
    if (pageChanged || !server || server.documentId !== documentId) return;
    serverHosting.value = server;
    if ((server.items.length || server.ip) && devStack.value) loading.value = false;
  }

  const onStorageChanged: Parameters<typeof chrome.storage.onChanged.addListener>[0] = (
    changes,
    area,
  ) => {
    if (
      area === "session" &&
      tabId !== undefined &&
      documentId &&
      serverHostingKey(tabId) in changes
    ) {
      void getCachedServerHosting(tabId, documentId)
        .then(showServerHosting)
        .catch(() => {});
    }
  };

  function markPageChanged() {
    pageChanged = true;
    devStack.value = null;
    serverHosting.value = undefined;
    error.value = "changed";
    loading.value = false;
  }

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

  const onNavigationCommitted: Parameters<
    typeof chrome.webNavigation.onCommitted.addListener
  >[0] = (page) => {
    // Chromium can report "loading" for fragment changes too. A commit identifies a new document.
    if (
      page.tabId === tabId &&
      page.frameId === 0 &&
      (page.documentLifecycle === undefined || page.documentLifecycle === "active")
    ) {
      markPageChanged();
    }
  };

  function lookupWordPressVersion(tabId: number, documentId: string, url: string) {
    const lookup = versions.wordpress;
    lookup.checking = true;
    void chrome.scripting
      .executeScript({
        target: { tabId, documentIds: [documentId] },
        injectImmediately: true,
        func: readWordPressVersion,
        args: [url],
      })
      .then(([injection]) => {
        if (!pageChanged) lookup.version = injection?.result ?? null;
      })
      .catch(() => {})
      .finally(() => {
        lookup.checking = false;
      });
  }

  async function lookupReactVersion(request: ReactVersionLookup) {
    const cached = await getCachedReactVersion(request).catch(() => undefined);
    if (pageChanged) return;

    const lookup = versions.react;
    if (cached) {
      lookup.version = cached.version;
      return;
    }
    lookup.checking = true;
    void chrome.runtime
      .sendMessage<ReactVersionLookup, string | null>(request)
      .then((version) => {
        if (!pageChanged) lookup.version = version;
      })
      .catch(() => {})
      .finally(() => {
        lookup.checking = false;
      });
  }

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
        error.value = ["chrome:", "brave:", "about:", "chrome-extension:", "devtools:"].includes(
          pageUrl.protocol,
        )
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
        if (!injection?.result || !injection.documentId) {
          error.value = "failed";
          return;
        }

        const { stack: core, url } = injection.result;
        if (withoutFragment(url) !== scanUrl) {
          markPageChanged();
          return;
        }

        documentId = injection.documentId;
        if (!checkedServerHosting) {
          checkedServerHosting = true;
          void getCachedServerHosting(tabId, documentId)
            .then(showServerHosting)
            .catch(() => {});
        }
        const target = { tabId, documentIds: [documentId] };
        const [[supplemental], [analytics]] = await Promise.all([
          chrome.scripting.executeScript({
            target,
            world: "MAIN",
            injectImmediately: true,
            func: detectSupplemental,
            args: [Boolean(core.wordpress)],
          }),
          chrome.scripting.executeScript({
            target,
            world: "MAIN",
            injectImmediately: true,
            func: detectAnalytics,
          }),
        ]);

        if (pageChanged) return;
        if (!supplemental?.result || !analytics?.result) {
          error.value = "failed";
          return;
        }
        if (
          withoutFragment(supplemental.result.url) !== scanUrl ||
          withoutFragment(analytics.result.url) !== scanUrl
        ) {
          markPageChanged();
          return;
        }

        const stack: DevStack = {
          ...core,
          ...supplemental.result.stack,
          ...analytics.result.stack,
        };
        if (stack.wordpress === true && !requestedWordPressVersion) {
          requestedWordPressVersion = true;
          lookupWordPressVersion(tabId, documentId, scanUrl);
        }
        if (stack.react === true && !requestedReactVersion) {
          requestedReactVersion = true;
          await lookupReactVersion({
            type: "lookupReactVersion",
            tabId,
            documentId,
            url: scanUrl,
            delayMs: Math.max(0, deadline - performance.now()),
          });
          if (pageChanged) return;
        }

        devStack.value = stack;
        const server = serverHosting.value;
        if (Object.values(stack).some(Boolean) || server?.items.length || server?.ip) {
          loading.value = false;
        }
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
    chrome.webNavigation.onCommitted.removeListener(onNavigationCommitted);
    chrome.storage.onChanged.removeListener(onStorageChanged);
  });

  return { devStack, serverHosting, versions, loading, error, currentUrl, currentDomain };
}
