<script setup lang="ts">
import type { Group } from "./types";
import TechnologyIcon from "../TechnologyIcon.vue";
defineProps<{ group: Group; icons: boolean }>();
</script>
<template>
  <div class="group">
    <h3>{{ group.name }}</h3>
    <ul>
      <li v-for="row in group.rows" :key="row.name" class="row">
        <span class="tech-name" :title="row.title"
          ><TechnologyIcon v-if="icons" class="tech-icon" :name="row.icon" />{{ row.name }}</span
        >
        <span v-if="row.value === null" class="value unknown" title="Version unknown"
          ><span aria-hidden="true">—</span
          ><span class="visually-hidden">Version unknown</span></span
        >
        <span v-else-if="row.value" class="value" :class="row.style">{{ row.value }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped lang="scss">
.group + .group {
  margin-top: 7px;
}
.group h3 {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--popup-group);
  font: 500 11px/1.5 var(--mono);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.group h3::after {
  content: "";
  flex: 1;
  border-top: 1px dashed var(--popup-rule);
}
.group ul {
  list-style: none;
  padding: 0;
  margin: 3px 0 0;
}
.row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
  padding-block: 4px;
}
.row > span {
  min-width: 0;
  overflow-wrap: anywhere;
}
.tech-name {
  display: flex;
  align-items: baseline;
  gap: 7px;
}
.tech-icon {
  width: 14px;
  height: 14px;
  flex: none;
  align-self: center;
  fill: currentColor;
  color: var(--popup-group);
}
.value {
  flex: 0 0 auto;
  max-width: 58%;
  color: var(--popup-value);
  font-size: 12px;
  text-align: right;
}
.pending,
.unknown {
  color: var(--popup-muted);
}
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.exact {
  color: var(--accent);
}
</style>
