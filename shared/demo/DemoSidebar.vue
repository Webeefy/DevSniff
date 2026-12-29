<script setup lang="ts">
defineProps<{ activeTab?: string; tabs: [string, string][]; responsive?: boolean }>();
const emit = defineEmits<{ select: [index: number] }>();
</script>
<template>
  <div
    class="tabs"
    :style="{ '--selected': tabs.findIndex(([, title]) => title === activeTab) }"
    :class="{ responsive }"
    :aria-hidden="activeTab ? undefined : true"
  >
    <template v-for="([mark, tab], index) in tabs" :key="tab">
      <button
        v-if="activeTab"
        type="button"
        :aria-pressed="activeTab === tab"
        @click="emit('select', index)"
      >
        <b aria-hidden="true">{{ mark }}</b>{{ tab }}
      </button>
      <span v-else><b>{{ mark }}</b>{{ tab }}</span>
    </template>
  </div>
</template>
<style scoped lang="scss">
.tabs {
  --gap: 4px;
  isolation: isolate;
  user-select: none;
  padding: 0 12px;
  font-size: 14px;
  font-weight: 550;
}
.tabs button {
  width: 100%;
  border: 0;
  color: inherit;
  font: inherit;
  background: none;
  cursor: pointer;
  &:hover:not([aria-pressed="true"]) {
    background: color-mix(in srgb, var(--frame-active) 60%, transparent);
  }
  &:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 1px;
  }
}
.tabs :is(span, button) {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 12px;
  margin-bottom: var(--gap);
  border-radius: 10px;
}
.tabs span:first-child,
.tabs button:first-child::before {
  background: var(--frame-active);
  box-shadow: 0 1px 3px #0001;
}

// Anchor the sliding background to the first tab so it inherits the responsive tab size.
.tabs button:first-child {
  position: relative;
  &::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    pointer-events: none;
    --offset: calc(var(--selected) * (100% + var(--gap)));
    transform: translateY(var(--offset));
  }
}
@media (prefers-reduced-motion: no-preference) {
  .tabs button:first-child::before {
    transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .tabs button {
    transition: background-color 140ms ease;
    b {
      transition: transform 180ms ease-out;
    }
    @media (hover: hover) {
      &:hover:not([aria-pressed="true"]) b {
        transform: translateY(-2px) rotate(-6deg);
      }
    }
    &:active b {
      transform: scale(0.86);
    }
  }
}
.tabs b {
  display: grid;
  place-items: center;
  background: #262421;
  color: white;
  border-radius: 5px;
  width: 20px;
  height: 20px;
  font:
    bold 15px Arial,
    sans-serif;
}
.tabs :is(span, button):nth-child(2) b {
  background: #af502e;
  border-radius: 50%;
}
.tabs :is(span, button):nth-child(3) b {
  background: #e9dfc8;
  color: #383a2d;
  font:
    bold 18px Georgia,
    serif;
}
.tabs :is(span, button):nth-child(4) b {
  background: #465dd1;
}
@media (max-width: 980px) {
  .tabs.responsive button:first-child::before {
    transform: translateX(var(--offset));
  }
  .tabs.responsive {
    display: flex;
    order: -1;
    gap: var(--gap);
    padding: 0;
  }
  .tabs.responsive :is(span, button) {
    flex: 1;
    min-width: 0;
    justify-content: center;
    padding-block: 9px;
  }
}
@media (max-width: 700px) {
  .tabs.responsive {
    font-size: 12px;
  }
  .tabs.responsive :is(span, button) {
    padding: 7px 2px;
    gap: 4px;
  }
  .tabs.responsive b,
  .tabs.responsive :is(span, button):nth-child(3) b {
    width: 15px;
    height: 15px;
    font-size: 11px;
  }
}
@media (max-width: 359px) {
  .tabs.responsive b,
  .tabs.responsive :is(span, button):nth-child(3) b {
    display: none;
  }
}
</style>
