<script setup lang="ts">
import { linkWeights, linkWeight } from "./logos";
import WindowLogo from "./WindowLogo.vue";
import { ref, useTemplateRef, watchEffect } from "vue";
import LogoReview from "./LogoReview.vue";
import ArtworkPreview from "./ArtworkPreview.vue";
import ArtworkScene from "./ArtworkScene.vue";
import SamplePopup from "./SamplePopup.vue";
import { artworks, type Artwork } from "./artworks";
import { scans, type ScanState } from "./samples";
import { vFit } from "./fit";

const palettes = {
  green: "Green",
  graphite: "Neutral + green",
  neutral: "Neutral",
  amber: "Neutral + amber",
};
const backgrounds = { light: "Light green", dark: "Dark green", mixed: "Mixed" };
const background = ref<keyof typeof backgrounds>("light");
const schemes = { dark: "Dark", light: "Light" };
const zooms = { fit: "Fit", actual: "100%" };
const palette = ref<keyof typeof palettes>("graphite");
const scheme = ref<keyof typeof schemes>("dark");
const icons = ref(true);
const state = ref<ScanState>("results");
const zoom = ref<keyof typeof zooms>("fit");
const selected = ref<Artwork>("link");
const dialog = useTemplateRef("dialog");

watchEffect(() => {
  document.documentElement.dataset.artwork = background.value;
  document.documentElement.dataset.palette = palette.value;
  document.documentElement.dataset.icons = icons.value ? "on" : "off";
});
function inspect(art: Artwork) {
  selected.value = art;
  zoom.value = "fit";
  dialog.value?.showModal();
}
</script>
<template>
  <main class="board">
    <header class="masthead">
      <div class="wordmark">
        <WindowLogo :size="32" />
        <h1>DevSniff design preview</h1>
      </div>
      <nav class="board-nav" aria-label="On this page">
        <a href="#logos">Logos</a><a href="#popup">Popup &amp; links</a>
        <a href="#screenshots">Screenshots</a>
        <a href="#store">Store artwork</a>
      </nav>
    </header>

    <LogoReview />
    <section id="popup" class="review-section" aria-labelledby="popup-title">
      <header class="section-head">
        <h2 id="popup-title">Popup &amp; link preview</h2>
        <p>Click an artwork preview to inspect it at full size.</p>
      </header>
      <div class="preview-controls">
        <div class="states" role="group" aria-labelledby="palette-label">
          <span id="palette-label" class="control-label">Popup palette</span>
          <button
            v-for="(option, key) in palettes"
            :key="key"
            type="button"
            :aria-pressed="palette === key"
            @click="palette = key"
          >
            {{ option }}
          </button>
        </div>
        <label class="icon-switch"
          ><input v-model="icons" type="checkbox" /> Technology icons</label
        >
        <div class="states" role="group" aria-labelledby="background-label">
          <span id="background-label" class="control-label">Artwork background</span>
          <button
            v-for="(option, key) in backgrounds"
            :key="key"
            type="button"
            :aria-pressed="background === key"
            @click="background = key"
          >
            {{ option }}
          </button>
        </div>
      </div>
      <div class="lead-grid">
        <div>
          <div class="states link-weights" role="group" aria-label="Link artwork weight">
            <span class="control-label">Link artwork weight</span>
            <button
              v-for="weight in linkWeights"
              :key="weight"
              type="button"
              :aria-pressed="linkWeight === weight"
              @click="linkWeight = weight"
            >
              {{ weight }}
            </button>
          </div>
          <ArtworkPreview art="link" @inspect="inspect" />
          <div class="preview-row">
            <ArtworkPreview art="message" @inspect="inspect" />
            <ArtworkPreview art="crop" @inspect="inspect" />
          </div>
        </div>

        <figure class="asset">
          <figcaption class="asset-caption">
            <h3>Extension popup</h3>
            <span class="asset-meta">328 px</span>
          </figcaption>
          <div class="popup-stage">
            <div class="states scheme-picker" role="group" aria-labelledby="scheme-label">
              <span id="scheme-label" class="control-label">Popup appearance</span>
              <button
                v-for="(option, key) in schemes"
                :key="key"
                type="button"
                :aria-pressed="scheme === key"
                @click="scheme = key"
              >
                {{ option }}
              </button>
            </div>
            <div class="states" role="group" aria-label="Sample popup state">
              <button
                v-for="(option, key) in scans"
                :key="key"
                type="button"
                :aria-pressed="state === key"
                @click="state = key"
              >
                {{ option.label }}
              </button>
            </div>
            <div v-fit class="popup-well" :data-scheme="scheme" aria-live="polite">
              <SamplePopup :state="state" />
            </div>
          </div>
        </figure>
      </div>
    </section>

    <section id="screenshots" class="review-section" aria-labelledby="screenshots-title">
      <header class="section-head">
        <h2 id="screenshots-title">README &amp; store screenshots</h2>
      </header>
      <div class="pair-grid shots">
        <ArtworkPreview art="screenshot" @inspect="inspect" />
        <ArtworkPreview art="versions" @inspect="inspect" /><ArtworkPreview
          art="server"
          @inspect="inspect"
        />
      </div>
    </section>

    <section id="store" class="review-section" aria-labelledby="store-title">
      <header class="section-head">
        <h2 id="store-title">Store artwork</h2>
        <p>Chrome Web Store &amp; Edge Add-ons</p>
      </header>
      <div class="pair-grid tiles">
        <ArtworkPreview art="small" @inspect="inspect" />
        <ArtworkPreview art="tagline" @inspect="inspect" />
      </div>
      <div class="marquee"><ArtworkPreview art="large" @inspect="inspect" /></div>
      <div class="icon-shelf" aria-label="Store icon size comparison">
        <ArtworkPreview art="chrome" @inspect="inspect" />
        <ArtworkPreview art="edge" @inspect="inspect" />
      </div>
    </section>
  </main>

  <dialog ref="dialog" closedby="any" aria-labelledby="inspection-title">
    <header class="dialog-bar">
      <h2 id="inspection-title">{{ artworks[selected].title }}</h2>
      <div class="dialog-controls" role="group" aria-label="Artwork display">
        <button
          v-for="(option, key) in zooms"
          :key="key"
          type="button"
          :aria-pressed="zoom === key"
          @click="zoom = key"
        >
          {{ option }}
        </button>
        <button type="button" @click="dialog?.close()">Close</button>
      </div>
    </header>
    <div
      v-fit="zoom === 'fit'"
      class="inspection"
      tabindex="0"
      role="region"
      aria-label="Artwork detail"
    >
      <ArtworkScene :art="selected" />
    </div>
  </dialog>
</template>
