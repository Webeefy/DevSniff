import { detectPage } from "@/content/detectPage";
import { readReactVersion } from "@/content/readReactVersion";
import {
  getCachedReactVersion,
  isSamePage,
  reactVersionKey,
  type CachedReactVersion,
  type PageIdentity,
  type ReactVersionLookup,
} from "@/reactVersionCache";

const toolbarIcons = {
  default: { 16: "logo-16.png", 32: "logo-32.png" },
  vue: { 16: "logo-vue-16.png", 32: "logo-vue-32.png" },
  react: { 16: "logo-react-16.png", 32: "logo-react-32.png" },
  angular: { 16: "logo-angular-16.png", 32: "logo-angular-32.png" },
  wordpress: { 16: "logo-wordpress-16.png", 32: "logo-wordpress-32.png" },
};
const toolbarIconPriority = ["angular", "vue", "react", "wordpress", "default"] as const;
const toolbarScans = new Map<number, PageIdentity>();
const reactLookups = new Map<number, {
  page: PageIdentity;
  result: Promise<string | null>;
}>();
const retryWindowMs = 1200;
const retryDelayMs = 200;

function setToolbarIcon(tabId: number, icon: keyof typeof toolbarIcons) {
  return chrome.action.setIcon({ tabId, path: toolbarIcons[icon] }).catch(() => {});
}

async function scanToolbar(page: PageIdentity) {
  const { tabId, documentId, url } = page;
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
      if (toolbarScans.get(tabId) !== page || injection?.result?.url !== url) return;

      const { stack } = injection.result;
      const icon = toolbarIconPriority.find((item) => item === "default" || stack[item]) ?? "default";
      if (toolbarIconPriority.indexOf(icon) < toolbarIconPriority.indexOf(shownIcon)) {
        shownIcon = icon;
        await setToolbarIcon(tabId, shownIcon);
      }
      if (shownIcon === "angular") return;

      const remaining = deadline - performance.now();
      if (remaining <= 0) return;
      await new Promise((resolve) => setTimeout(resolve, Math.min(retryDelayMs, remaining)));
    }
  } catch {
    // The document can be replaced or inaccessible to the extension.
  } finally {
    if (toolbarScans.get(tabId) === page) toolbarScans.delete(tabId);
  }
}

function isActiveTopLevelFrame({ frameId, documentLifecycle }: { frameId: number; documentLifecycle?: string }) {
  // Firefox does not expose the document lifecycle on navigation events.
  return frameId === 0 && (documentLifecycle === undefined || documentLifecycle === "active");
}

function startToolbarScan(page: PageIdentity & Parameters<typeof isActiveTopLevelFrame>[0]) {
  if (!isActiveTopLevelFrame(page) || !/^https?:\/\//.test(page.url)) return;
  const current = toolbarScans.get(page.tabId);
  if (!current || !isSamePage(current, page)) void scanToolbar(page);
}

function discardPage(tabId: number) {
  toolbarScans.delete(tabId);
  reactLookups.delete(tabId);
  void chrome.storage.session.remove(reactVersionKey(tabId)).catch(() => {});
}

chrome.webNavigation.onCommitted.addListener((page) => {
  if (!isActiveTopLevelFrame(page)) return;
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
chrome.webNavigation.onReferenceFragmentUpdated.addListener(onSameDocumentNavigation);
chrome.tabs.onRemoved.addListener(discardPage);
chrome.tabs.onReplaced?.addListener((tabId, removedTabId) => {
  discardPage(removedTabId);
  chrome.webNavigation.getFrame({ tabId, frameId: 0 }).then((frame) => {
    if (frame) startToolbarScan({ ...frame, tabId, frameId: 0 });
  }).catch(() => {});
});

async function findReactVersion(page: ReactVersionLookup) {
  const { tabId, documentId, url } = page;
  const current = await chrome.webNavigation.getFrame({ tabId, frameId: 0 });
  if (
    current?.documentId !== documentId || current.url !== url ||
    reactLookups.get(tabId)?.page !== page
  ) return null;

  const cached = await getCachedReactVersion(page);
  if (cached) return cached.version;

  // Give late framework preloads the same time to appear as the popup scan.
  await new Promise((resolve) => setTimeout(resolve, Math.min(page.delayMs, retryWindowMs)));
  if (reactLookups.get(tabId)?.page !== page) return null;

  const [injection] = await chrome.scripting.executeScript({
    target: { tabId, documentIds: [documentId] },
    injectImmediately: true,
    func: readReactVersion,
    args: [url],
  });

  if (reactLookups.get(tabId)?.page !== page) return null;
  const version = injection?.result ?? null;
  const entry: CachedReactVersion = { tabId, documentId, url, version };
  await chrome.storage.session.set({ [reactVersionKey(tabId)]: entry });
  return version;
}

chrome.runtime.onMessage.addListener((message: ReactVersionLookup, sender, respond) => {
  if (sender.id !== chrome.runtime.id || sender.tab || message?.type !== "lookupReactVersion") return;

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

  const result = findReactVersion(message).catch(() => null).finally(() => {
    if (reactLookups.get(message.tabId)?.page === message) reactLookups.delete(message.tabId);
  });
  reactLookups.set(message.tabId, { page: message, result });
  void result.then(respond);
  return true;
});
