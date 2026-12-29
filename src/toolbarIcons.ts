export const toolbarIconPriority = ["angular", "vue", "react", "wordpress", "default"] as const;
export type ToolbarIcon = (typeof toolbarIconPriority)[number];

const key = (tabId: number) => `toolbarIcon:${tabId}`;
const isMinimal = (appearance: unknown) =>
  (appearance as { palette?: unknown } | undefined)?.palette === "minimal";

export function createToolbarIcons() {
  let minimal: boolean | undefined;
  const current = new Map<number, ToolbarIcon>();

  function paint(icon: ToolbarIcon, tabId?: number) {
    const name = icon === "default" ? "logo" : `logo-${icon}`;
    const base = minimal ? `${name}-minimal` : name;
    return chrome.action
      .setIcon({
        tabId,
        path: { 16: `${base}-16.png`, 32: `${base}-32.png` },
      })
      .catch(() => {});
  }

  const ready = chrome.storage.local.get("appearance").then(({ appearance }) => {
    if (minimal !== undefined) return;
    minimal = isMinimal(appearance);
    return paint("default");
  });

  // A suspended service worker loses its map, but the browser retains tab overrides.
  async function refresh() {
    void paint("default");
    const tabs = await chrome.tabs.query({});
    const ids = tabs.flatMap(({ id }) => (id === undefined ? [] : [id]));
    const saved = await chrome.storage.session.get(ids.map(key));
    for (const id of ids) {
      const icon = current.get(id) ?? toolbarIconPriority.find((name) => name === saved[key(id)]);
      void paint(icon ?? "default", id);
    }
  }

  chrome.storage.local.onChanged.addListener(({ appearance }) => {
    if (!appearance || isMinimal(appearance.newValue) === isMinimal(appearance.oldValue)) return;
    minimal = isMinimal(appearance.newValue);
    void refresh();
  });

  async function set(tabId: number, icon: ToolbarIcon) {
    current.set(tabId, icon);
    if (icon === "default") void chrome.storage.session.remove(key(tabId));
    else void chrome.storage.session.set({ [key(tabId)]: icon });
    await ready;
    if (current.get(tabId) === icon) await paint(icon, tabId);
  }

  function remove(tabId: number) {
    current.delete(tabId);
    void chrome.storage.session.remove(key(tabId));
  }

  return { set, remove };
}
