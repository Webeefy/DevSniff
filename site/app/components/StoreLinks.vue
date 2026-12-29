<script setup lang="ts">
import { ArrowUpRight, ArrowDown } from "@lucide/vue";
import { storeInstallPath, storeUrls, type Store } from "../../stores";
const props = defineProps<{ preferred?: Store; featured?: boolean }>();
const names = { chrome: "Chrome", firefox: "Firefox", edge: "Edge" };
const stores = computed(() => {
  const all = (Object.keys(names) as Store[]).filter((store) => storeUrls[store]);
  if (!props.preferred) return all;
  return props.featured
    ? [props.preferred]
    : [props.preferred, ...all.filter((store) => store !== props.preferred)];
});
</script>
<template>
  <div class="actions">
    <a
      v-for="store in stores"
      :key="store"
      :href="storeInstallPath(store)"
      class="install"
      target="_blank"
      rel="noopener noreferrer"
      :class="{ primary: featured && preferred }"
    >
      <img draggable="false" :src="'/assets/' + store + '.svg'" alt="" width="24" height="24" />
      <span v-if="featured && preferred">Add to {{ names[store] }}</span
      ><span v-else>{{ names[store] }}</span>
      <ArrowUpRight :size="18" aria-hidden="true" />
    </a>
    <a v-if="featured && preferred" class="other nav-link" href="#stores"
      >Other browsers <ArrowDown :size="14" aria-hidden="true"
    /></a>
  </div>
</template>

<style scoped lang="scss">
.actions,
.install,
.other {
  display: flex;
  align-items: center;
}
.actions a {
  user-select: none;
}
.other {
  gap: 5px;
}
.actions {
  justify-content: center;
  flex-wrap: wrap;
  gap: 14px;
}
.install {
  text-decoration: none;
  justify-content: center;
  gap: 12px;
  padding: 14px 22px;
  border-radius: 11px;
  border: 1px solid var(--line);
  font-size: 17px;
  font-weight: 650;
  transition:
    box-shadow 160ms ease,
    border-color 160ms ease,
    filter 160ms ease;
  @media (hover: hover) {
    &:hover {
      box-shadow: 0 3px 12px #14261325;
      border-color: var(--secondary);
    }
  }
  &.primary {
    background: var(--button);
    color: var(--button-text);
    padding: 16px 25px;
    box-shadow: 0 3px 0 #152c1626;
  }
  @media (hover: hover) {
    &.primary:hover {
      filter: brightness(1.07);
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    transition-property: box-shadow, border-color, filter, transform;
    &:active {
      transform: translateY(2px);
      box-shadow: none;
      transition-duration: 70ms;
    }
  }
}
.other {
  font: 14px var(--mono);
  color: var(--secondary);
  padding: 10px 6px;
}
@media (min-width: 761px) and (max-width: 920px) {
  .install:not(.primary) {
    padding-inline: 16px;
    gap: 8px;
    svg {
      display: none;
    }
  }
}
@media (max-width: 760px) {
  .actions {
    gap: 8px;
  }
  .install {
    padding: 11px 9px;
    gap: 6px;
    font-size: 14px;
  }
  .install:not(.primary) svg {
    display: none;
  }
  .install.primary {
    font-size: 16px;
  }
}
@media (max-width: 390px) {
  .install:not(.primary) {
    padding-inline: 6px;
  }
}
@media (max-width: 359px) {
  .install:not(.primary) {
    flex-direction: column;
    min-width: 28%;
  }
}
</style>
