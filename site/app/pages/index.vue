<script setup lang="ts">
import DemoBrowser from "@ui/demo/DemoBrowser.vue";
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
  <div class="showcase">
    <LandingHero class="intro" :preferred="preferred" />
    <section class="preview">
      <h2>Make it yours.</h2>
      <DemoBrowser landing class="demo" />
    </section>
  </div>
  <TechnologyCatalog />
  <LandingInstall :preferred="preferred" />
</template>

<style scoped lang="scss">
.preview {
  position: relative;
  h2 {
    margin-bottom: clamp(28px, 5svh, 52px);
    @media (max-width: 700px) {
      margin-bottom: 24px;
    }
  }
}
@supports (animation-timeline: scroll(root)) {
  @media (prefers-reduced-motion: no-preference) {
    .showcase {
      --motion-end: clamp(260px, min(34svh, 32vw), 350px);
      --zoom-end: clamp(190px, 26svh, 270px);
      overflow-x: clip;
      @media (max-width: 760px), (orientation: portrait), (min-height: 1200px) {
        // Tall screens show most of the demo before the first scroll.
        --motion-end: clamp(165px, 650px - 36svh, 230px);
        --zoom-end: calc(var(--motion-end) - 55px);
      }
    }
    .intro,
    .preview h2,
    .demo {
      animation-fill-mode: both;
      animation-timeline: scroll(root);
    }
    .intro {
      animation-range-end: var(--motion-end);
      animation-name: recede;
      animation-timing-function: linear;
      &:has(:focus-visible) {
        animation: none;
      }
    }
    .preview h2 {
      position: absolute;
      bottom: 100%;
      width: 100%;
      pointer-events: none;
      animation-name: show-title;
      animation-range: calc(var(--motion-end) * 0.85) calc(var(--motion-end) + 45px);
    }
    .intro:has(:focus-visible) + .preview h2 {
      visibility: hidden;
    }
    @supports (animation-timeline: view()) {
      @media (min-width: 761px) and (min-height: 850px) {
        .showcase {
          --drift: 32px;
          padding-bottom: var(--drift);
        }
        .preview {
          animation: ease-past-center ease-in-out both;
          animation-timeline: view();
          animation-range: cover calc(50% - 140px) cover calc(50% + 100px);
        }
      }
    }
    .demo {
      --zoom: 1.075;
      animation-name: reveal-demo;
      animation-range-end: var(--zoom-end);
      animation-timing-function: ease-out;
      transform-origin: top center;
      @media (max-width: 980px) {
        --zoom: 1.035;
      }
      @media (max-width: 700px) {
        --zoom: 1.02;
      }
    }
  }
}
@keyframes ease-past-center {
  to {
    transform: translateY(var(--drift));
  }
}
@keyframes recede {
  30% {
    opacity: 1;
  }
  85% {
    opacity: 0;
  }
  100% {
    opacity: 0;
    transform: translateY(min(60%, 28svh, var(--motion-end) * 0.85)) scale(0.9);
  }
}
@keyframes show-title {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
}
@keyframes reveal-demo {
  to {
    transform: scale(var(--zoom));
  }
}
</style>
