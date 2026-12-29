import { ref, onUnmounted } from "vue";
import type { Appearance } from "../shared/appearance";

function parseAppearance(raw?: unknown): Appearance {
  const value = raw as Partial<Appearance> | undefined;
  return {
    palette: value?.palette === "minimal" ? "minimal" : "devsniff",
    scheme: value?.scheme === "light" || value?.scheme === "dark" ? value.scheme : "inherit",
    icons: value?.icons !== false,
  };
}

export function useAppearance() {
  const appearance = ref<Appearance>();
  const error = ref("");

  function onChange(changes: Record<string, chrome.storage.StorageChange>) {
    if (changes.appearance) appearance.value = parseAppearance(changes.appearance.newValue);
  }
  chrome.storage.local.onChanged.addListener(onChange);
  onUnmounted(() => chrome.storage.local.onChanged.removeListener(onChange));

  chrome.storage.local
    .get("appearance")
    .then(({ appearance: saved }) => {
      appearance.value ??= parseAppearance(saved);
    })
    .catch(() => {
      appearance.value ??= parseAppearance();
      error.value = "Couldn’t load your settings.";
    });

  async function save(change: Partial<Appearance>) {
    const next = { ...parseAppearance(appearance.value), ...change };
    appearance.value = next;
    try {
      await chrome.storage.local.set({ appearance: next });
      error.value = "";
    } catch {
      error.value = "Couldn’t save your settings. Try again.";
    }
  }

  return { appearance, save, error };
}
