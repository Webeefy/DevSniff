<script setup lang="ts">
import { computed } from "vue";
import ArtworkScene from "./ArtworkScene.vue";
import { artworks, type Artwork } from "./artworks";
import { vFit } from "./fit";
const props = defineProps<{ art: Artwork }>();
defineEmits<{ inspect: [art: Artwork] }>();
const scene = computed(() => artworks[props.art]);
</script>
<template>
  <figure class="asset">
    <figcaption class="asset-caption">
      <h3>{{ scene.title }}</h3>
      <span class="asset-meta">{{ scene.size }}</span>
    </figcaption>
    <button
      v-fit
      type="button"
      class="asset-preview"
      :class="{
        'inbox-stage': art === 'message' || art === 'crop',
        'crop-preview': art === 'crop',
      }"
      :aria-label="'Inspect ' + scene.title"
      @click="$emit('inspect', art)"
    >
      <ArtworkScene :art="art" />
    </button>
  </figure>
</template>
