export interface PageIdentity {
  tabId: number;
  documentId: string;
  url: string;
}

export interface ReactVersionLookup extends PageIdentity {
  type: "lookupReactVersion";
  delayMs: number;
}

export interface CachedReactVersion extends PageIdentity {
  version: string | null;
}

export const reactVersionKey = (tabId: number) => `reactVersion:${tabId}`;

export function isSamePage(first: PageIdentity, second: PageIdentity) {
  return first.tabId === second.tabId && first.documentId === second.documentId && first.url === second.url;
}

export async function getCachedReactVersion(page: PageIdentity): Promise<CachedReactVersion | undefined> {
  const key = reactVersionKey(page.tabId);
  const entries = await chrome.storage.session.get<Record<string, CachedReactVersion>>(key);
  const entry = entries[key];
  return entry && isSamePage(entry, page) ? entry : undefined;
}
