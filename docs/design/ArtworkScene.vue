<script setup lang="ts">
import { computed } from "vue";
import { artworks, type Artwork } from "./artworks";
import SamplePopup from "./SamplePopup.vue";
import { scans } from "./samples";
const props = defineProps<{ art: Artwork }>();
const scene = computed(() => artworks[props.art]);
</script>
<template>
  <div
    class="scene"
    :class="scene.classes"
    :style="{ width: scene.width + 'px', height: scene.height ? scene.height + 'px' : undefined }"
  >
    <template v-if="art === 'message' || art === 'crop'">
      <ArtworkScene art="link" :style="{ zoom: art === 'message' ? 0.25 : 0.3125 }" />
      <div v-if="art === 'message'" class="message-copy">
        <strong>DevSniff — See what websites run on.</strong><span>devsniff.webeefy.com</span>
      </div>
    </template>
    <template v-else>
      <template v-if="art === 'link' || art === 'large'">
        <div class="art-copy">
          <div class="wordmark">
            <img class="pixel" src="/logo.svg" width="48" height="48" alt="" /><span>DevSniff</span>
          </div>
          <p class="art-headline">See what<br />websites run on.</p>
          <p class="art-description">A browser extension for inspecting websites.</p>
        </div>
        <SamplePopup />
      </template>
      <template v-else-if="art === 'screenshot' || art === 'supporting'">
        <div class="browser">
          <div class="browser-bar">
            <span class="browser-dots" aria-hidden="true">●●●</span>
            <span class="address">{{ scans.results.url }}</span
            ><span class="toolbar-logo"
              ><img class="pixel" src="/logo.svg" width="24" height="24" alt=""
            /></span>
          </div>
          <div class="browser-page"></div>
        </div>
        <SamplePopup />
      </template>
      <div v-else-if="art === 'small'" class="wordmark">
        <img class="pixel" src="/logo.svg" width="80" height="80" alt="" /><span>DevSniff</span>
      </div>
      <img
        v-else
        class="pixel"
        src="/logo.svg"
        :width="art === 'chrome' ? 96 : 224"
        :height="art === 'chrome' ? 96 : 224"
        alt=""
      />
      <div class="corners" aria-hidden="true"><span v-for="n in 4" :key="n"></span></div>
    </template>
  </div>
</template>
