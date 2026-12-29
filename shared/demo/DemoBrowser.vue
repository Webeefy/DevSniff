<script setup lang="ts">
import DevSniffPopup from "../popup/DevSniffPopup.vue";
import { ref, watch } from "vue";
import type { Appearance } from "../appearance";
import BrowserFrame from "./BrowserFrame.vue";
import WindowLogo from "../WindowLogo.vue";
import { defaultSite, sites } from "./sites";
import DemoPage from "./DemoPage.vue";
import DemoSettings from "./DemoSettings.vue";

const tabs = sites.map(({ mark, title }): [string, string] => [mark, title]);
const site = ref(defaultSite);

const popupOpen = ref(true);
defineProps<{ landing?: boolean }>();
const palette = defineModel<Appearance["palette"]>("palette", { default: "devsniff" });
const scheme = defineModel<Appearance["scheme"]>("scheme", { default: "inherit" });
const icons = defineModel<boolean>("icons", { default: true });

watch([palette, scheme, icons], () => {
  popupOpen.value = true;
});
</script>
<template>
  <figure
    class="frame"
    :class="{ landing }"
    :aria-label="`Example DevSniff scan for ${site.title}`"
  >
    <BrowserFrame
      responsive
      :address="site.scan.domain"
      :tabs="tabs"
      :active-tab="site.title"
      :class="site.title.toLowerCase()"
      @select="site = sites[$event] ?? defaultSite"
    >
      <template #extension>
        <button
          type="button"
          class="extension"
          aria-label="DevSniff demo results"
          :aria-expanded="popupOpen"
          @click="popupOpen = !popupOpen"
        >
          <WindowLogo
            :src="site.logo"
            :size="22"
            :color="palette === 'minimal' ? 'Neutral' : 'Green'"
          />
        </button>
      </template>
      <DemoPage :key="site.title" :title="site.title" />
      <template #popup>
        <Transition name="scan">
          <DevSniffPopup
            v-if="popupOpen"
            :scan="site.scan"
            :theme="palette"
            :icons="icons"
            :scheme="scheme"
            class="scan"
          />
        </Transition>
      </template>
    </BrowserFrame>
    <DemoSettings
      v-model:palette="palette"
      v-model:scheme="scheme"
      v-model:icons="icons"
      :landing="landing"
    />
  </figure>
</template>
<style scoped lang="scss">
.frame {
  position: relative;
  margin-inline: auto;
  width: min(1040px, 88%);
}
.frame::before,
.frame::after,
.browser::before,
.browser::after {
  content: "";
  position: absolute;
  width: 18px;
  height: 18px;
  pointer-events: none;
}
.frame::before,
.frame::after {
  --entry-y: -4vw;
  top: -16px;
  border-top: 1px solid var(--secondary);
}
.browser::before,
.browser::after {
  --entry-y: 4vw;
  bottom: -17px;
  border-bottom: 1px solid var(--secondary);
}
.frame::before,
.browser::before {
  left: -16px;
  border-left: 1px solid var(--secondary);
}
.frame::after,
.browser::after {
  right: -16px;
  border-right: 1px solid var(--secondary);
}
.objects {
  --frame-page: light-dark(#f8eadd, #37251e);
}
.journal {
  --frame-page: light-dark(#efefdb, #1b322e);
}
.metric {
  --frame-page: light-dark(#eef1fc, #141a2e);
}
.extension {
  position: relative;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition:
    background-color 140ms ease,
    box-shadow 140ms ease;
  @media (hover: hover) {
    &:hover {
      background: light-dark(#ffffff80, #ffffff10);
    }
    &[aria-expanded="true"]:hover {
      background: light-dark(#fff, #54615e);
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    transition-property: background-color, box-shadow, transform;
    &:active {
      transform: scale(0.92);
    }
  }
  &[aria-expanded="true"] {
    background: var(--frame-active);
    box-shadow: 0 1px 3px #0001;
  }
}
.scan {
  position: absolute;
  transform-origin: calc(100% - 19px) top;
  top: 6px;
  right: 9px;
  max-width: calc(100% - 18px);
  box-shadow: 0 12px 34px #16201b40;
}
.scan-leave-active {
  pointer-events: none;
}
@media (prefers-reduced-motion: no-preference) {
  .scan-enter-active,
  .scan-leave-active {
    transition:
      opacity 140ms ease,
      transform 180ms cubic-bezier(0.2, 0.8, 0.3, 1);
  }
  .scan-leave-active {
    transition-duration: 110ms;
  }
  .scan-enter-from,
  .scan-leave-to {
    opacity: 0;
    transform: translateY(-6px) scale(0.95);
  }
}
@supports (animation-timeline: scroll(root)) {
  @media (prefers-reduced-motion: no-preference) {
    .frame.landing:not(:has(.settings :focus-visible)) {
      &::before,
      &::after,
      .browser::before,
      .browser::after,
      .settings {
        animation: reveal ease-in-out both;
        animation-timeline: scroll(root);
        animation-range: var(--zoom-end) calc(var(--zoom-end) + 130px);
      }
      &::before,
      .browser::before {
        --entry-x: -5vw;
      }
      &::after,
      .browser::after {
        --entry-x: 5vw;
      }
      .settings {
        --entry-y: 10px;
        @media (max-height: 1000px) {
          animation: none;
        }
      }
    }
  }
}
@keyframes reveal {
  from {
    opacity: 0;
    transform: translate(var(--entry-x, 0), var(--entry-y, 0));
    pointer-events: none;
  }
}
@media (max-width: 700px) {
  .frame {
    width: 92%;
  }
  .frame::before,
  .frame::after,
  .browser::before,
  .browser::after {
    display: none;
  }
  .browser {
    --scan-top: clamp(125px, 72svh - 432px, 200px);
    --canvas-height: calc(var(--scan-top) + 344px);
  }
  .browser:has(.scan) {
    --preview-height: var(--scan-top);
  }
  .scan {
    top: var(--scan-top);
    inset-inline: 0;
    margin-inline: auto;
    transform-origin: top center;
  }
}
</style>
