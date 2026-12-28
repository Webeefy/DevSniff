<script setup lang="ts">
import WindowLogo from "./WindowLogo.vue";
import { colors, selectedColor } from "./logos";
const technologies = {
  Angular: "/logo-angular.svg",
  Vue: "/logo-vue.svg",
  React: "/logo-react.svg",
  WordPress: "/logo-wordpress.svg",
};
</script>
<template>
  <section id="logos" class="review-section" aria-labelledby="logos-title">
    <header class="section-head">
      <h2 id="logos-title">Rounded browser window</h2>
      <p>Choose the logo color for the popup and artwork. Monochrome popups always use Neutral.</p>
    </header>
    <div class="logo-options">
      <button
        v-for="tone in colors"
        :key="tone"
        type="button"
        :aria-pressed="selectedColor === tone"
        @click="selectedColor = tone"
      >
        <span class="art"><WindowLogo :color="tone" :size="80" /></span>
        <strong>{{ tone }}</strong>
        <span v-for="theme in ['day', 'night']" :key="theme" class="logo-sizes" :class="theme">
          <WindowLogo v-for="size in [16, 32]" :key="size" :color="tone" :size="size" />
        </span>
      </button>
    </div>
    <div class="logo-context">
      <div class="wordmark"><WindowLogo :size="48" />DevSniff</div>
      <div class="toolbar-series">
        <figure v-for="(src, name) in { Default: undefined, ...technologies }" :key="name">
          <WindowLogo :src="src" :size="32" />
          <figcaption>{{ name }}</figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>
<style lang="scss" scoped>
.logo-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.logo-options button {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: center;
  background: var(--panel);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 0;
  overflow: hidden;
}
.logo-options button:hover {
  border-color: var(--ink);
}
.logo-options button[aria-pressed="true"] {
  outline: 2px solid #47743b;
  outline-offset: 1px;
}
.art {
  height: 112px;
  grid-row: 1 / 3;
}
strong {
  grid-column: 1;
  grid-row: 3;
  font-size: 14px;
  padding: 10px;
}
.logo-sizes,
.logo-context,
.toolbar-series {
  display: flex;
  align-items: center;
  gap: 24px;
}
.logo-sizes {
  justify-content: center;
  height: 100%;
  min-height: 56px;
  grid-column: 2;
}
.day {
  background: #eee;
}
.night {
  grid-row: 2 / 4;
  background: #303134;
}
.logo-context {
  margin-top: 18px;
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 20px 30px;
  justify-content: space-between;
  flex-wrap: wrap;
  background: var(--panel);
}
.wordmark {
  font-size: 36px;
}
figure {
  display: grid;
  justify-items: center;
  gap: 8px;
  font: 12px var(--mono);
}
@media (max-width: 660px) {
  .logo-options button {
    grid-template-columns: 1fr;
  }
  .logo-sizes {
    grid-column: 1;
    grid-row: auto;
  }
  .logo-context {
    padding: 16px;
    justify-content: center;
  }
  .toolbar-series {
    flex-wrap: wrap;
    justify-content: center;
    gap: 14px;
  }
}
</style>
