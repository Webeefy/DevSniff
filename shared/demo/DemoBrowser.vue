<script setup lang="ts">
import DevSniffPopup from "../popup/DevSniffPopup.vue";
import { ref, watch } from "vue";
import type { Appearance } from "../appearance";
import DemoToolbar from "./DemoToolbar.vue";
import DemoForma from "./DemoForma.vue";
import DemoSidebar from "./DemoSidebar.vue";
import DemoSettings from "./DemoSettings.vue";
import { forma } from "./forma";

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
  <figure class="frame" :class="{ landing }" aria-label="Example DevSniff scan for Forma">
    <div class="browser">
      <div class="traffic" aria-hidden="true"><i></i><i></i><i></i></div>
      <DemoToolbar v-model:open="popupOpen" :palette="palette" :domain="forma.domain" />
      <DemoSidebar />
      <div class="canvas">
        <DemoForma />
        <Transition name="scan">
          <DevSniffPopup
            v-if="popupOpen"
            :scan="forma"
            :theme="palette"
            :icons="icons"
            :scheme="scheme"
            class="scan"
          />
        </Transition>
      </div>
    </div>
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
.browser {
  position: relative;
  display: grid;
  grid-template-columns: 18% 1fr;
  grid-template-rows: 64px auto;
  background: light-dark(#e2e5df, #303734);
  color: light-dark(#343935, #ebefec);
  border-radius: 22px;
  border: 1px solid light-dark(#aeb8ab, #59655f);
  box-shadow:
    inset 0 1px 1px light-dark(#fff, #ffffff15),
    0 30px 60px -22px #192a1d47,
    0 5px 14px #25341d12;
  padding: 0 11px 11px 0;
}
.traffic {
  display: flex;
  align-items: center;
  padding-left: 24px;
  gap: 8px;
}
.traffic i {
  width: 12px;
  height: 12px;
  background: #ff675f;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px #0001;
}
.traffic i:nth-child(2) {
  background: #ffc04a;
}
.traffic i:last-child {
  background: #53c35d;
}
.canvas {
  background: #f7f5ef;
  position: relative;
  border-radius: 13px;
  overflow: hidden;
  min-width: 0;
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
@media (max-width: 980px) {
  .traffic {
    display: none;
  }
  .browser {
    display: flex;
    flex-direction: column;
    padding: 9px;
    border-radius: 18px;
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
    padding: 7px;
    border-radius: 16px;
  }
  .scan {
    top: var(--scan-top);
    inset-inline: 0;
    margin-inline: auto;
    transform-origin: top center;
  }
  .canvas {
    height: calc(var(--scan-top) + 344px);
  }
}
</style>
