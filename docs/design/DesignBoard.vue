<script setup lang="ts">
import WindowLogo from "../../shared/WindowLogo.vue";
import { ref, useTemplateRef, watchEffect } from "vue";
import LogoReview from "./LogoReview.vue";
import ArtworkPreview from "./ArtworkPreview.vue";
import ArtworkScene from "./ArtworkScene.vue";
import SamplePopup from "./SamplePopup.vue";
import { artworks, type Artwork } from "./artworks";
import { scans, type ScanState } from "./samples";
import { vFit } from "./fit";
import { icons, palette, palettes } from "./themes";

const appearances = { both: "Both", system: "System", light: "Light", dark: "Dark" };
const appearance = ref<keyof typeof appearances>("both");
const backgrounds = { light: "Light green", dark: "Dark green", mixed: "Mixed" };
const background = ref<keyof typeof backgrounds>("mixed");
const schemes = { dark: "Dark", light: "Light" };
const zooms = { fit: "Fit", actual: "100%" };

const darkChat = ref(true);
const state = ref<ScanState>("results");
const zoom = ref<keyof typeof zooms>("fit");
const firefox = ref(false);
const selected = ref<Artwork>("link");
const dialog = useTemplateRef("dialog");

watchEffect(() => {
  document.documentElement.dataset.artwork = background.value;
  document.documentElement.dataset.chat = darkChat.value ? "dark" : "light";
});
function inspect(art: Artwork) {
  firefox.value = false;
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
          <span id="palette-label" class="control-label">Theme</span>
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
        <div class="states" role="group" aria-labelledby="appearance-label">
          <span id="appearance-label" class="control-label">Appearance</span>
          <button
            v-for="(option, key) in appearances"
            :key="key"
            type="button"
            :aria-pressed="appearance === key"
            @click="appearance = key"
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
        <div class="link-previews">
          <ArtworkPreview art="link" @inspect="inspect" />
          <label class="icon-switch chat-switch"
            ><input v-model="darkChat" type="checkbox" /> Dark chat preview</label
          >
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
            <div class="popup-pair" :data-appearance="appearance" aria-live="polite">
              <figure v-for="(label, scheme) in schemes" :key="scheme" :data-mode="scheme">
                <figcaption class="control-label">{{ label }}</figcaption>
                <div v-fit class="popup-well" :data-scheme="scheme">
                  <SamplePopup :state="state" />
                </div>
              </figure>
            </div>
          </div>
        </figure>
      </div>
    </section>

    <section id="screenshots" class="review-section" aria-labelledby="screenshots-title">
      <header class="section-head">
        <h2 id="screenshots-title">README &amp; store screenshots</h2>
      </header>
      <div class="pair-grid">
        <ArtworkPreview art="screenshot" @inspect="inspect" />
        <ArtworkPreview art="toolbar" @inspect="inspect" />
        <ArtworkPreview art="versions" @inspect="inspect" />
        <ArtworkPreview art="server" @inspect="inspect" />
        <ArtworkPreview art="themes" @inspect="inspect" />
        <ArtworkPreview art="minimal" @inspect="inspect" />
        <ArtworkPreview art="readmeOverview" @inspect="inspect" />
        <ArtworkPreview art="readmeToolbar" @inspect="inspect" />
        <ArtworkPreview art="readmeAppearance" @inspect="inspect" />
      </div>
    </section>

    <section id="store" class="review-section" aria-labelledby="store-title">
      <header class="section-head">
        <h2 id="store-title">Store artwork</h2>
        <p>Chrome Web Store &amp; Edge Add-ons</p>
      </header>
      <div class="tiles">
        <ArtworkPreview art="tagline" @inspect="inspect" />
        <div class="icon-shelf" aria-label="Store icon size comparison">
          <ArtworkPreview art="chrome" @inspect="inspect" />
          <ArtworkPreview art="edge" @inspect="inspect" />
        </div>
      </div>
      <div class="marquee"><ArtworkPreview art="large" @inspect="inspect" /></div>
    </section>
  </main>

  <dialog ref="dialog" closedby="any" aria-labelledby="inspection-title">
    <header class="dialog-bar">
      <h2 id="inspection-title">{{ artworks[selected].title }}</h2>
      <div class="dialog-controls" role="group" aria-label="Artwork display">
        <button
          v-if="artworks[selected].classes.includes('screenshot')"
          type="button"
          :aria-pressed="firefox"
          @click="firefox = !firefox"
        >
          Firefox 4:3
        </button>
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
      :class="{ firefox }"
      tabindex="0"
      role="region"
      aria-label="Artwork detail"
    >
      <ArtworkScene :art="selected" :style="firefox ? { height: '960px' } : {}" />
    </div>
  </dialog>
</template>
