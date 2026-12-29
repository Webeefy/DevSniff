<script setup lang="ts">
import { serverTechnologies } from "@ui/serverTechnologies";
import TechnologyIcon from "@ui/TechnologyIcon.vue";

const groups = {
  Frameworks: [
    ["Vue", "vuedotjs"],
    ["Nuxt", "nuxt"],
    ["React", "react"],
    ["Next.js", "nextdotjs"],
    ["Angular", "angular"],
    ["AngularJS", "angularjs"],
    ["Astro", "astro"],
    ["SvelteKit", "svelte"],
    ["VitePress", "vitepress"],
  ],
  Libraries: [
    ["jQuery", "jquery"],
    ["React Router", "reactrouter"],
    ["Bootstrap", "bootstrap"],
    ["Alpine.js", "alpinedotjs"],
    ["htmx", "htmx"],
    ["GSAP", "gsap"],
    ["LitElement", "lit"],
    ["Polymer", "polymerproject"],
    ["Emotion", "emotion"],
    ["WordPress Interactivity API", "wordpress"],
  ],
  CMS: [
    ["WordPress", "wordpress"],
    ["MediaWiki", "mediawiki"],
    ["Joomla", "joomla"],
    ["Drupal", "drupal"],
    ["1C-Bitrix", "bitrix"],
    ["Ghost", "ghost"],
    ["HubSpot CMS", "hubspot"],
  ],
  Analytics: [
    ["Google Tag Manager", "googletagmanager"],
    ["Google Analytics 4", "googleanalytics"],
    ["Yandex.Metrica", "metrica"],
    ["Meta Pixel", "meta"],
    ["Microsoft Clarity", "clarity"],
    ["Fathom Analytics", "fathom"],
  ],
  "Page builders": [
    ["Elementor", "elementor"],
    ["Gutenberg", "gutenberg"],
    ["Wix", "wix"],
    ["Squarespace", "squarespace"],
    ["Tilda", "tildapublishing"],
    ["Webflow", "webflow"],
  ],
  "Server & Hosting": Object.values(serverTechnologies).map(
    ({ name, icon }) => [name, icon] as const,
  ),
  "E-commerce": [
    ["Shopify", "shopify"],
    ["WooCommerce", "woocommerce"],
  ],
} as const;
</script>
<template>
  <section id="detects" class="catalog">
    <h2>What it detects</h2>
    <dl>
      <div v-for="(items, label) in groups" :key="label">
        <dt class="rule">{{ label }}</dt>
        <dd>
          <ul>
            <li v-for="[name, icon] in items" :key="icon">
              <TechnologyIcon :name="icon" class="mark" />
              {{ name }}
            </li>
          </ul>
        </dd>
      </div>
    </dl>
  </section>
</template>
<style scoped lang="scss">
.catalog {
  max-width: 980px;
  margin: 144px auto 100px;
  padding: 0 30px;
}
dl {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 30px 64px;
  margin: 48px 0 0;
}
dt {
  color: var(--secondary);
}
dd {
  margin: 14px 0 0;
  font: 15px/1.7 var(--mono);
}
ul {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 22px;
  list-style: none;
  padding: 0;
  margin: 0;
}
li {
  display: flex;
  align-items: center;
  gap: 8px;
}
.mark {
  width: 20px;
  height: 20px;
  flex: none;
  fill: var(--secondary);
}
@media (max-width: 700px) {
  dl {
    grid-template-columns: 1fr;
    gap: 24px;
  }
  .catalog {
    margin: 96px auto 64px;
  }
}
.rule {
  display: flex;
  align-items: center;
  gap: 9px;
  text-transform: uppercase;
  font: 550 12px/1.4 var(--mono);
  letter-spacing: 0.04em;
}
.rule::after {
  content: "";
  flex: 1;
  border-top: 1px dashed currentColor;
  opacity: 0.42;
}
</style>
