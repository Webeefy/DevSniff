export type Store = "chrome" | "firefox" | "edge";

export const storeUrls: Record<Store, string | null> = {
  chrome: null,
  firefox: "https://addons.mozilla.org/en-US/firefox/addon/devsniff/",
  edge: "https://microsoftedge.microsoft.com/addons/detail/devsniff/abekkgjpohldmpojdfjagnnelkejeagn",
};

export function storeInstallPath(store: Store) {
  return `/install/${store}`;
}
