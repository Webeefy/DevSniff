<script setup lang="ts">
import { useAppearance } from "../appearance";
import DevSniffPopup from "../../shared/popup/DevSniffPopup.vue";
import type { PopupScan } from "../../shared/popup/types";
import { computed } from "vue";
import { groupTechnologies } from "./technologyGroups";
import { usePageScan, type ScanError } from "./usePageScan";

const { appearance } = useAppearance();
function openSettings() {
  void chrome.runtime.openOptionsPage();
}

const scanStatuses = {
  scanning: { kind: "scanning", message: "Scanning page…", mark: ">" },
  empty: { kind: "empty", message: "No supported technologies found", mark: "–" },
  restricted: {
    kind: "restricted",
    message: "Browser page restricted",
    mark: "!",
    detail: "Extensions can’t inspect internal browser pages.",
  },
  unavailable: {
    kind: "error",
    message: "This page can’t be inspected",
    mark: "!",
    detail: "Open an HTTP or HTTPS page to scan it.",
  },
  noTab: { kind: "error", message: "Could not identify the active tab", mark: "!" },
  failed: { kind: "error", message: "Could not inspect this page", mark: "!" },
  changed: {
    kind: "error",
    message: "The page changed",
    mark: "!",
    detail: "Reopen DevSniff to inspect it.",
  },
} satisfies Record<ScanError | "scanning" | "empty", NonNullable<PopupScan["status"]>>;

const { devStack, serverHosting, versions, loading, error, currentUrl, currentDomain } =
  usePageScan();

const scan = computed<PopupScan>(() => {
  const page = { domain: currentDomain.value, url: currentUrl.value };
  if (loading.value) return { ...page, status: scanStatuses.scanning };
  if (error.value) return { ...page, status: scanStatuses[error.value] };

  const groups = groupTechnologies(devStack.value, serverHosting.value, versions);
  return groups.length ? { ...page, groups } : { ...page, status: scanStatuses.empty };
});
</script>

<template>
  <main>
    <DevSniffPopup
      v-if="appearance"
      :scan="scan"
      :theme="appearance.palette"
      :icons="appearance.icons"
      :scheme="appearance.scheme"
      :open-settings="openSettings"
    />
  </main>
</template>
