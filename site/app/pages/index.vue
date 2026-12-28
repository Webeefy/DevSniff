<script setup lang="ts">
import { detectStore } from "../../landing";
import type { Store } from "../../stores";
const title = "DevSniff — See what websites run on";
const description =
  "Inspect frameworks, versions, analytics tags and server headers in one browser popup.";
useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: "website",
  ogUrl: "https://devsniff.webeefy.com/",
  ogImage: "https://devsniff.webeefy.com/social-preview.png",
  ogImageWidth: 1280,
  ogImageHeight: 640,
  twitterCard: "summary_large_image",
});
const preferred = ref<Store>();
onMounted(() => {
  const browser = navigator as Navigator & {
    userAgentData?: { brands: readonly { brand: string }[] };
  };
  preferred.value = detectStore(browser.userAgent, browser.userAgentData?.brands);
});
</script>
<template>
  <LandingHero :preferred="preferred" />
  <DemoBrowser />
  <TechnologyCatalog />
  <LandingInstall :preferred="preferred" />
</template>
