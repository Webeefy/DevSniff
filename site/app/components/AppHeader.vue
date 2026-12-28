<script setup lang="ts">
import { ArrowUpRight } from "@lucide/vue";
</script>
<template>
  <header class="wrap">
    <AppBrand />
    <nav aria-label="Main">
      <a href="https://github.com/Webeefy/devSniff" target="_blank" rel="noopener noreferrer"
        >GitHub <ArrowUpRight :size="16" aria-hidden="true" /></a
      ><ThemeToggle />
    </nav>
  </header>
</template>
<style scoped lang="scss">
header,
nav,
a {
  display: flex;
  align-items: center;
}
header {
  justify-content: space-between;
  padding-block: 28px;
}
nav {
  font: 600 14px var(--mono);
  gap: 22px;
}
a {
  gap: 5px;
  text-decoration: none;
}
a:hover {
  text-decoration: underline;
}
@media (max-width: 760px) {
  header {
    padding-block: 18px;
  }
  nav {
    gap: 9px;
    font-size: 13px;
  }
}
@media (min-width: 761px) and (max-height: 840px) {
  header {
    padding-block: 20px;
  }
}
</style>
