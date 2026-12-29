import { announcement } from "./announcements";
import { detectPage } from "@/content/detectPage";
import { readReactVersion } from "@/content/readReactVersion";
import {
  getCachedReactVersion,
  isSamePage,
  reactVersionKey,
  withoutFragment,
  type CachedReactVersion,
  type PageIdentity,
  type ReactVersionLookup,
} from "@/reactVersionCache";
import {
  detectServerHosting,
  serverHostingKey,
  type CachedServerHosting,
  type ServerHosting,
} from "@/serverHosting";

export function startBackground() {
  chrome.runtime.onInstalled.addListener(({ reason, previousVersion }) => {
    const version = chrome.runtime.getManifest().version;
    if (reason === "install") {
      void chrome.tabs.create({ url: chrome.runtime.getURL("options.html#welcome") });
    } else if (reason === "update" && previousVersion !== version && announcement) {
      void chrome.tabs.create({ url: chrome.runtime.getURL("options.html#updated") });
    }
  });

  const toolbarIcons = {
    default: { 16: "logo-16.png", 32: "logo-32.png" },
    vue: { 16: "logo-vue-16.png", 32: "logo-vue-32.png" },
    react: { 16: "logo-react-16.png", 32: "logo-react-32.png" },
    angular: { 16: "logo-angular-16.png", 32: "logo-angular-32.png" },
    wordpress: { 16: "logo-wordpress-16.png", 32: "logo-wordpress-32.png" },
  };
  const toolbarIconPriority = ["angular", "vue", "react", "wordpress", "default"] as const;
  const toolbarScans = new Map<number, PageIdentity>();
  const fragmentScans = new Map<number, ReturnType<typeof setTimeout>>();
  const reactLookups = new Map<
    number,
    {
      page: PageIdentity;
      result: Promise<string | null>;
    }
  >();
  const retryWindowMs = 1200;
  const retryDelayMs = 200;
  const fragmentSettleMs = 300;
  const documentRequests: chrome.webRequest.RequestFilter = {
    urls: ["http://*/*", "https://*/*"],
    types: ["main_frame"],
  };
  const pendingServerHosting = new Map<
    number,
    {
      requestId: string;
      response?: ServerHosting & { url: string; timeStamp: number };
    }
  >();
  const committedServerPages = new Map<
    number,
    PageIdentity & { timeStamp: number; previousCommit: number }
  >();

  function saveServerHosting(tabId: number): boolean {
    const page = committedServerPages.get(tabId);
    const response = pendingServerHosting.get(tabId)?.response;
    if (!page || !response || response.timeStamp > page.timeStamp) return false;

    pendingServerHosting.delete(tabId);
    if (
      response.timeStamp <= page.previousCommit ||
      withoutFragment(response.url) !== withoutFragment(page.url) ||
      (!response.items.length && !response.ip)
    )
      return false;

    const entry: CachedServerHosting = {
      documentId: page.documentId,
      items: response.items,
      ip: response.ip,
    };
    void chrome.storage.session.set({ [serverHostingKey(tabId)]: entry }).catch(() => {});
    return true;
  }

  chrome.webRequest.onBeforeRequest.addListener(({ tabId, requestId }) => {
    if (tabId >= 0) pendingServerHosting.set(tabId, { requestId });
    return undefined;
  }, documentRequests);

  chrome.webRequest.onResponseStarted.addListener(
    ({ tabId, requestId, url, statusCode, responseHeaders, ip, fromCache, timeStamp }) => {
      const pending = pendingServerHosting.get(tabId);
      // Redirects and provisional responses do not describe the document that commits.
      if (
        pending?.requestId === requestId &&
        (statusCode >= 400 || (statusCode >= 200 && statusCode < 300))
      ) {
        pending.response = {
          url,
          timeStamp,
          items: detectServerHosting(responseHeaders ?? []),
          ip: fromCache ? undefined : ip,
        };
        // Navigation and response events can arrive in either order.
        saveServerHosting(tabId);
      }
    },
    documentRequests,
    ["responseHeaders"],
  );

  chrome.webRequest.onErrorOccurred.addListener(({ tabId, requestId }) => {
    if (pendingServerHosting.get(tabId)?.requestId === requestId)
      pendingServerHosting.delete(tabId);
  }, documentRequests);

  function setToolbarIcon(tabId: number, icon: keyof typeof toolbarIcons) {
    return chrome.action.setIcon({ tabId, path: toolbarIcons[icon] }).catch(() => {});
  }

  async function scanToolbar(page: PageIdentity, clearIfEmpty: boolean) {
    const { tabId, documentId, url } = page;
    const scanUrl = withoutFragment(url);
    const deadline = performance.now() + retryWindowMs;
    let shownIcon: keyof typeof toolbarIcons = "default";
    toolbarScans.set(tabId, page);

    try {
      while (toolbarScans.get(tabId) === page) {
        const [injection] = await chrome.scripting.executeScript({
          target: { tabId, documentIds: [documentId] },
          world: "MAIN",
          injectImmediately: true,
          func: detectPage,
          args: [true],
        });
        if (
          toolbarScans.get(tabId) !== page ||
          !injection?.result ||
          withoutFragment(injection.result.url) !== scanUrl
        )
          return;

        const { stack } = injection.result;
        const icon =
          toolbarIconPriority.find((item) => item === "default" || stack[item]) ?? "default";
        if (toolbarIconPriority.indexOf(icon) < toolbarIconPriority.indexOf(shownIcon)) {
          shownIcon = icon;
          await setToolbarIcon(tabId, shownIcon);
        }
        if (shownIcon === "angular") return;

        const remaining = deadline - performance.now();
        if (remaining <= 0) break;
        await new Promise((resolve) => setTimeout(resolve, Math.min(retryDelayMs, remaining)));
      }
      if (clearIfEmpty && shownIcon === "default" && toolbarScans.get(tabId) === page) {
        await setToolbarIcon(tabId, "default");
      }
    } catch {
      // The document can be replaced or inaccessible to the extension.
    } finally {
      if (toolbarScans.get(tabId) === page) toolbarScans.delete(tabId);
    }
  }

  function isActiveTopLevelFrame({
    frameId,
    documentLifecycle,
  }: {
    frameId: number;
    documentLifecycle?: string;
  }) {
    // Firefox does not expose the document lifecycle on navigation events.
    return frameId === 0 && (documentLifecycle === undefined || documentLifecycle === "active");
  }

  function startToolbarScan(
    page: PageIdentity & Parameters<typeof isActiveTopLevelFrame>[0],
    clearIfEmpty = false,
  ) {
    if (!isActiveTopLevelFrame(page) || !/^https?:\/\//.test(page.url)) return;
    const current = toolbarScans.get(page.tabId);
    if (clearIfEmpty || !current || !isSamePage(current, page))
      void scanToolbar(page, clearIfEmpty);
  }

  function discardPage(tabId: number) {
    toolbarScans.delete(tabId);
    clearTimeout(fragmentScans.get(tabId));
    fragmentScans.delete(tabId);
    reactLookups.delete(tabId);
    void chrome.storage.session.remove(reactVersionKey(tabId)).catch(() => {});
  }

  chrome.webNavigation.onCommitted.addListener((page) => {
    if (!isActiveTopLevelFrame(page)) return;
    const { tabId, documentId, url, timeStamp } = page;
    if (documentId) {
      const previousCommit = committedServerPages.get(tabId)?.timeStamp ?? -Infinity;
      committedServerPages.set(tabId, { tabId, documentId, url, timeStamp, previousCommit });
    }
    if (!documentId || !saveServerHosting(tabId)) {
      void chrome.storage.session.remove(serverHostingKey(tabId)).catch(() => {});
    }
    discardPage(page.tabId);
    void setToolbarIcon(page.tabId, "default");
    // A page restored from the back-forward cache may already be loaded.
    if (page.transitionQualifiers.includes("forward_back")) startToolbarScan(page);
  });
  chrome.webNavigation.onCompleted.addListener(startToolbarScan);

  function onSameDocumentNavigation(page: Parameters<typeof startToolbarScan>[0]) {
    if (!isActiveTopLevelFrame(page)) return;
    discardPage(page.tabId);
    void setToolbarIcon(page.tabId, "default");
    startToolbarScan(page);
  }

  chrome.webNavigation.onHistoryStateUpdated.addListener(onSameDocumentNavigation);
  chrome.webNavigation.onReferenceFragmentUpdated.addListener((page) => {
    if (!isActiveTopLevelFrame(page)) return;
    const { tabId } = page;
    clearTimeout(fragmentScans.get(tabId));
    // Hash routers can change the page after a fragment update. Wait for the URL to settle.
    fragmentScans.set(
      tabId,
      setTimeout(() => {
        fragmentScans.delete(tabId);
        startToolbarScan(page, true);
      }, fragmentSettleMs),
    );
  });

  function discardTab(tabId: number) {
    discardPage(tabId);
    pendingServerHosting.delete(tabId);
    committedServerPages.delete(tabId);
    void chrome.storage.session.remove(serverHostingKey(tabId)).catch(() => {});
  }

  chrome.tabs.onRemoved.addListener(discardTab);
  chrome.tabs.onReplaced?.addListener((tabId, removedTabId) => {
    discardTab(removedTabId);
    chrome.webNavigation
      .getFrame({ tabId, frameId: 0 })
      .then((frame) => {
        if (frame) startToolbarScan({ ...frame, tabId, frameId: 0 });
      })
      .catch(() => {});
  });

  async function findReactVersion(page: ReactVersionLookup) {
    const { tabId, documentId, url } = page;
    const current = await chrome.webNavigation.getFrame({ tabId, frameId: 0 });
    if (
      current?.documentId !== documentId ||
      withoutFragment(current.url) !== withoutFragment(url) ||
      reactLookups.get(tabId)?.page !== page
    )
      return null;

    const cached = await getCachedReactVersion(page);
    if (cached) return cached.version;

    // Give late framework preloads the same time to appear as the popup scan.
    await new Promise((resolve) => setTimeout(resolve, Math.min(page.delayMs, retryWindowMs)));
    if (reactLookups.get(tabId)?.page !== page) return null;

    const [injection] = await chrome.scripting.executeScript({
      target: { tabId, documentIds: [documentId] },
      injectImmediately: true,
      func: readReactVersion,
      args: [withoutFragment(url)],
    });

    if (reactLookups.get(tabId)?.page !== page) return null;
    const version = injection?.result ?? null;
    const entry: CachedReactVersion = { tabId, documentId, url, version };
    await chrome.storage.session.set({ [reactVersionKey(tabId)]: entry });
    return version;
  }

  chrome.runtime.onMessage.addListener((message: ReactVersionLookup, sender, respond) => {
    if (sender.id !== chrome.runtime.id || sender.tab || message?.type !== "lookupReactVersion")
      return;

    const current = reactLookups.get(message.tabId);
    if (current) {
      // A stale popup request cannot displace the active lookup for the tab.
      if (!isSamePage(current.page, message)) {
        respond(null);
        return;
      }
      void current.result.then(respond);
      return true;
    }

    const result = findReactVersion(message)
      .catch(() => null)
      .finally(() => {
        if (reactLookups.get(message.tabId)?.page === message) reactLookups.delete(message.tabId);
      });
    reactLookups.set(message.tabId, { page: message, result });
    void result.then(respond);
    return true;
  });
}
