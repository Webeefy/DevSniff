<script setup lang="ts">
import BrowserFrame from "../../shared/demo/BrowserFrame.vue";
import WindowLogo from "../../shared/WindowLogo.vue";
import { computed } from "vue";
import { artworks, type Artwork } from "./artworks";
import { icons, palette, palettes } from "./themes";
import { technologies } from "./logos";
import ResultGroup from "../../shared/popup/ResultGroup.vue";
import PopupSurface from "../../shared/popup/PopupSurface.vue";
import TechnologyIcon from "../../shared/TechnologyIcon.vue";
import SamplePopup from "./SamplePopup.vue";
import { forma } from "../../shared/demo/forma";
import { fieldNotes, scans, versionGroups, serverGroups } from "./samples";
const props = defineProps<{ art: Artwork }>();
const overview = computed(() => (props.art === "readmeOverview" ? fieldNotes : scans.results));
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
      <template v-if="art === 'link'">
        <div
          v-for="(marks, side) in [
            ['angular', 'react', 'vuedotjs'],
            ['wordpress', 'nextdotjs', 'nginx'],
          ]"
          :key="side"
          class="signal"
          aria-hidden="true"
        >
          <TechnologyIcon v-for="icon in marks" :key="icon" :name="icon" :data-tech="icon" />
        </div>
        <div class="art-copy">
          <div class="wordmark"><WindowLogo :size="84" />DevSniff</div>
          <p class="art-headline">See what<br />websites run on.</p>
          <p class="art-description">Website technology detector</p>
        </div></template
      >
      <template v-else-if="art === 'large'">
        <div class="art-copy">
          <div class="wordmark"><WindowLogo :size="48" /><span>DevSniff</span></div>
          <p class="art-headline">See what<br />websites run on.</p>
          <p class="art-description">Inspect frameworks, versions, analytics and servers.</p>
        </div>
        <SamplePopup />
      </template>
      <template v-else-if="art === 'screenshot' || art === 'readmeOverview'">
        <BrowserFrame
          class="field-notes"
          theme="sage"
          :address="art === 'readmeOverview' ? overview.domain : overview.url"
          :tabs="[
            ['◒', 'Field Notes'],
            ['O', 'Objects'],
            ['J', 'Journal'],
            ['▟', 'Metric'],
          ]"
        >
          <template #extension>
            <span class="toolbar-logo"><WindowLogo src="/logo-angular.svg" :size="26" /></span>
          </template>
          <div class="browser-page">
            <div class="demo-mark"><span aria-hidden="true">◒</span> Field Notes</div>
            <p>Issue 04 &nbsp; / &nbsp; Web development</p>
            <strong>Building for<br />the web.</strong>
            <div class="demo-landscape" aria-hidden="true"></div>
          </div>
          <template #popup><SamplePopup :scan="overview" /></template>
        </BrowserFrame>
      </template>
      <template v-else-if="art === 'toolbar' || art === 'readmeToolbar'">
        <div v-if="art === 'toolbar'" class="detail-copy">
          <div class="wordmark"><WindowLogo :size="48" />DevSniff</div>
          <p class="art-headline">{{ scene.title }}</p>
          <p class="art-description">Spot the technology right in your browser toolbar.</p>
        </div>
        <div class="toolbar-examples">
          <div v-for="(src, name) in technologies" :key="name" class="toolbar-example">
            <BrowserFrame theme="sage" :address="name.toLowerCase() + '.example'">
              <template #extension><WindowLogo :src="src" :size="60" /></template>
            </BrowserFrame>
            <strong>{{ name }}</strong>
          </div>
        </div>
      </template>
      <template v-else-if="art === 'versions' || art === 'server'">
        <div class="detail-copy">
          <div class="wordmark"><WindowLogo :size="48" />DevSniff</div>
          <p class="art-headline">{{ scene.title }}</p>
          <p class="art-description">
            {{
              art === "versions"
                ? "Check framework and library versions at a glance."
                : "See which response headers reveal the server and check the connection IP."
            }}
          </p>
        </div>
        <div :data-scheme="art === 'server' ? 'light' : 'dark'">
          <PopupSurface class="detail" :theme="palette">
            <ResultGroup
              v-for="group in art === 'versions' ? versionGroups : serverGroups"
              :key="group.name"
              :group="group"
              :icons="icons"
            />
          </PopupSurface>
        </div>
      </template>
      <template v-else-if="art === 'themes' || art === 'minimal'">
        <div class="detail-copy">
          <div class="wordmark"><WindowLogo :size="48" />DevSniff</div>
          <p class="art-headline">{{ scene.title }}</p>
          <p class="art-description">
            {{
              art === "themes"
                ? "Choose light or dark, or follow your system settings."
                : "Choose a neutral palette and hide icons for a simpler list."
            }}
          </p>
        </div>
        <div class="theme-pair">
          <div
            v-for="mode in art === 'themes' ? ['light', 'dark'] : ['dark', 'light']"
            :key="mode"
            :data-scheme="mode"
          >
            <SamplePopup
              :hide-icons="art === 'minimal'"
              :theme="art === 'themes' ? 'devsniff' : 'minimal'"
            />
          </div>
        </div>
      </template>
      <template v-else-if="art === 'readmeAppearance'">
        <template v-for="(label, theme) in palettes" :key="theme">
          <div v-for="mode in ['light', 'dark']" :key="mode" :data-scheme="mode">
            <strong>{{ label }} · {{ mode }}</strong>
            <SamplePopup :scan="forma" :theme="theme" :hide-icons="theme === 'minimal'" />
          </div>
        </template>
      </template>
      <div v-else-if="art === 'tagline'" class="wordmark">
        <WindowLogo :size="80" /><span>DevSniff</span>
        <p>Website technology detector</p>
      </div>
      <WindowLogo v-else :size="art === 'chrome' ? 96 : 224" />
      <div v-if="art !== 'chrome' && art !== 'edge'" class="corners" aria-hidden="true">
        <span v-for="n in 4" :key="n"></span>
      </div>
    </template>
  </div>
</template>
