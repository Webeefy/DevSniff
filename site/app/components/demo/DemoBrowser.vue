<script setup lang="ts">
import DevSniffPopup from "@ui/popup/DevSniffPopup.vue";
import { forma } from "~/data/forma";
</script>
<template>
  <figure class="frame" aria-label="Example DevSniff scan for Forma">
    <div class="browser">
      <div class="traffic" aria-hidden="true"><i></i><i></i><i></i></div>
      <DemoToolbar :domain="forma.domain" />
      <DemoSidebar />
      <div class="canvas"><DemoForma /><DevSniffPopup :scan="forma" class="scan" /></div>
    </div>
  </figure>
</template>
<style scoped lang="scss">
.frame {
  position: relative;
  margin-inline: auto;
  width: min(1040px, 88%);
  &::before,
  &::after {
    content: "";
    position: absolute;
    top: -16px;
    width: 18px;
    height: 18px;
    border-top: 1px solid var(--secondary);
  }
  &::before {
    left: -16px;
    border-left: 1px solid var(--secondary);
  }
  &::after {
    right: -16px;
    border-right: 1px solid var(--secondary);
  }
}
.browser {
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
  top: 6px;
  right: 9px;
  max-width: calc(100% - 18px);
  box-shadow: 0 12px 34px #16201b40;
}
@media (max-width: 700px) {
  .frame {
    width: 94%;
  }
  .frame::before,
  .frame::after,
  .traffic {
    display: none;
  }
  .browser {
    display: flex;
    flex-direction: column;
    padding: 7px;
    border-radius: 16px;
  }
  .scan {
    top: 160px;
    right: 50%;
    transform: translateX(50%);
  }
  .canvas {
    height: 528px;
  }
}
</style>
