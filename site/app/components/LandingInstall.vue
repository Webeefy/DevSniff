<script setup lang="ts">
import type { Store } from "../../stores";
defineProps<{ preferred?: Store }>();
</script>
<template>
  <section id="stores" class="stores">
    <h2>Get DevSniff</h2>
    <StoreLinks :preferred="preferred" />
  </section>
</template>

<style scoped lang="scss">
.stores {
  padding: 70px 16px 90px;
  background: color-mix(in srgb, var(--paper), var(--secondary) 6%);
}
.stores h2 {
  margin-bottom: 32px;
}
</style>
