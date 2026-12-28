<script setup lang="ts">
import WindowLogo from "@ui/WindowLogo.vue";
defineProps<{ small?: boolean }>();
</script>
<template>
  <a class="brand" :class="{ small }" href="/"><WindowLogo :size="small ? 24 : 34" />DevSniff</a>
</template>
<style scoped lang="scss">
.brand {
  display: flex;
  align-items: center;
  text-decoration: none;
  font:
    760 26px/1 system-ui,
    sans-serif;
  letter-spacing: -0.045em;
  gap: 10px;
}
.small {
  font-size: 20px;
}
@media (max-width: 760px) {
  .brand:not(.small) {
    font-size: 21px;
    gap: 7px;
  }
  .brand:not(.small) svg {
    width: 27px;
    height: 27px;
  }
}
</style>
