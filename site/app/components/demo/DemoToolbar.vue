<script setup lang="ts">
import { ChevronLeft, ChevronRight, RotateCw, LockKeyhole } from "@lucide/vue";
import TechnologyIcon from "@ui/TechnologyIcon.vue";
import WindowLogo from "@ui/WindowLogo.vue";
defineProps<{ domain: string }>();
</script>
<template>
  <div class="toolbar" aria-hidden="true">
    <div class="navigation">
      <ChevronLeft :size="20" /><ChevronRight :size="20" /><RotateCw :size="16" />
    </div>
    <div class="address"><LockKeyhole :size="14" />{{ domain }}</div>
    <span class="extension"
      ><WindowLogo :size="26" /><TechnologyIcon class="mark" name="react"
    /></span>
  </div>
</template>
<style scoped lang="scss">
.toolbar,
.navigation,
.address {
  display: flex;
  align-items: center;
}
.navigation {
  gap: 6px;
}
.toolbar {
  gap: 20px;
  padding: 0 15px 0 4px;
  color: light-dark(#565e57, #d2dad6);
}
.address {
  flex: 1;
  justify-content: center;
  gap: 7px;
  background: light-dark(#f5f6f2, #202523);
  border-radius: 10px;
  height: 36px;
  font: 13px var(--mono);
}
.extension {
  position: relative;
  display: grid;
  place-items: center;
}
.extension .mark {
  position: absolute;
  width: 22px;
  height: 17px;
  background: #f5f1e4;
  top: 7px;
  fill: #087ea4;
}
@media (max-width: 700px) {
  .navigation {
    display: none;
  }
  .toolbar {
    padding: 4px 8px 10px;
    gap: 10px;
  }
  .address {
    height: 30px;
  }
}
</style>
