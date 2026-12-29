<script setup lang="ts">
defineProps<{ tabs: [string, string][]; responsive?: boolean }>();
</script>
<template>
  <div class="tabs" :class="{ responsive }" aria-hidden="true">
    <span v-for="[mark, tab] in tabs" :key="tab"><b>{{ mark }}</b>{{ tab }}</span>
  </div>
</template>
<style scoped lang="scss">
.tabs {
  user-select: none;
  padding: 0 12px;
  font-size: 14px;
  font-weight: 550;
}
.tabs span {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 12px;
  margin-bottom: 4px;
  border-radius: 10px;
}
.tabs span:first-child {
  background: var(--frame-active);
  box-shadow: 0 1px 3px #0001;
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
.tabs span:nth-child(2) b {
  background: #af502e;
  border-radius: 50%;
}
.tabs span:nth-child(3) b {
  background: #e9dfc8;
  color: #383a2d;
  font:
    bold 18px Georgia,
    serif;
}
.tabs span:nth-child(4) b {
  background: #465dd1;
}
@media (max-width: 980px) {
  .tabs.responsive {
    display: flex;
    order: -1;
    gap: 4px;
    padding: 0;
  }
  .tabs.responsive span {
    flex: 1;
    justify-content: center;
    padding-block: 9px;
  }
}
@media (max-width: 700px) {
  .tabs.responsive {
    font-size: 12px;
  }
  .tabs.responsive span {
    padding: 7px 2px;
    gap: 4px;
  }
  .tabs.responsive b,
  .tabs.responsive span:nth-child(3) b {
    width: 15px;
    height: 15px;
    font-size: 11px;
  }
}
@media (max-width: 359px) {
  .tabs.responsive b,
  .tabs.responsive span:nth-child(3) b {
    display: none;
  }
}
</style>
