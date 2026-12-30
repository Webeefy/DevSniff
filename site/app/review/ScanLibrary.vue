<script setup lang="ts">
import { ArrowLeft, ArrowRight, ChevronDown, History, ImageOff, Search, X } from "@lucide/vue";
import TechnologyIcon from "@ui/TechnologyIcon.vue";
import type { ScanReview } from "@ui/scanReview";

useSeoMeta({ title: "Scan library — DevSniff", robots: "noindex,nofollow" });
const { data, error, status, refresh } = await useFetch<ScanReview[]>("/scan-data/scans.json", {
  server: false,
  default: () => [],
});
const query = ref("");
const filter = ref("");
const dialog = ref<HTMLDialogElement>();
const selected = ref<ScanReview>();
const byOrigin = computed(() => Map.groupBy(data.value, (scan) => scan.origin));
const latest = computed(() => [...byOrigin.value.values()].map((scans) => scans[0]!));
const history = computed(() =>
  selected.value ? (byOrigin.value.get(selected.value.origin) ?? []) : [],
);
function selectAttempt(event: Event) {
  const id = Number((event.target as HTMLSelectElement).value);
  const scan = history.value.find((item) => item.id === id);
  if (scan) selected.value = scan;
}
const results = computed(() => {
  const term = query.value.trim().toLowerCase();
  return latest.value.filter(
    (s) =>
      (!filter.value || s.status === filter.value) &&
      [s.origin, ...s.technologies.flatMap((t) => [t.name, t.slug, t.version ?? ""])].some((v) =>
        v.toLowerCase().includes(term),
      ),
  );
});
const statuses = computed(() => [...new Set(latest.value.map((s) => s.status))].sort());
const date = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});
const stamp = (time: string) => date.format(new Date(time));
const label = (s: string) =>
  s === "success" ? "Complete" : s[0]!.toUpperCase() + s.slice(1).replaceAll("_", " ");
const position = computed(() =>
  results.value.findIndex((s) => s.origin === selected.value?.origin),
);
onMounted(() => {
  const modal = dialog.value;
  if (!modal) return;
  modal.addEventListener("click", (event) => {
    if (event.target !== modal) return;
    const rect = modal.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      modal.close();
  });
  modal.addEventListener("keydown", (event) => {
    if (event.target instanceof HTMLSelectElement) return;
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  });
});
async function openScan(scan: ScanReview) {
  selected.value = scan;
  await nextTick();
  dialog.value?.showModal();
  dialog.value?.scrollTo(0, 0);
}
function move(step: number) {
  const item = results.value[position.value + step];
  if (item) {
    selected.value = item;
    dialog.value?.scrollTo(0, 0);
  }
}
function clear() {
  query.value = "";
  filter.value = "";
}
</script>
<template>
  <section class="library wrap">
    <div class="intro">
      <h1>Scan library</h1>
      <p v-if="data[0]" class="updated">
        Last scan <time :datetime="data[0].scannedAt">{{ stamp(data[0].scannedAt) }}</time>
      </p>
    </div>
    <div class="tools">
      <label class="search"
        ><Search :size="20" aria-hidden="true" /><input
          v-model="query"
          type="search"
          aria-label="Search domains, technologies or versions"
          placeholder="Search sites, technologies or versions"
      /></label>
      <label class="filter"
        ><select v-model="filter" aria-label="Scan status">
          <option value="">All statuses</option>
          <option v-for="s in statuses" :key="s" :value="s">{{ label(s) }}</option></select
        ><ChevronDown :size="17" aria-hidden="true"
      /></label>
    </div>
    <p v-if="error" class="empty">
      Could not load scans. <button @click="refresh()">Retry</button>
    </p>
    <p v-else-if="status !== 'success'" class="empty">Loading scans…</p>
    <template v-else>
      <div class="meta">
        <span aria-live="polite"
          >{{ results.length }} {{ results.length === 1 ? "site" : "sites" }}</span
        ><span>Newest first</span>
      </div>
      <p v-if="!data.length" class="empty">No scans yet.</p>
      <p v-else-if="!results.length" class="empty">
        No matching scans. <button @click="clear">Clear filters</button>
      </p>
      <div class="cards">
        <button v-for="s in results" :key="s.id" class="card" @click="openScan(s)">
          <span class="shot">
            <img v-if="s.image" :src="s.image" alt="" loading="lazy" />
            <span v-else class="missing"
              ><ImageOff :size="25" aria-hidden="true" />No screenshot</span
            >
          </span>
          <span class="body">
            <span class="heading"
              ><strong :title="s.origin">{{ s.domain }}</strong
              ><span class="badge" :data-state="s.status">{{ label(s.status) }}</span></span
            >
            <span class="tags">
              <span v-for="t in s.technologies" :key="t.slug"
                ><TechnologyIcon :name="t.icon" />{{ t.name }}</span
              >
              <span v-if="!s.technologies.length">{{
                s.status === "success" ? "No matches" : "No results"
              }}</span>
            </span>
            <span class="stamp"
              >{{ stamp(s.scannedAt) }}<span>{{ (s.elapsed / 1000).toFixed(2) }} s</span></span
            >
          </span>
        </button>
      </div>
    </template>
    <dialog ref="dialog" aria-labelledby="scan-title">
      <template v-if="selected">
        <div class="bar">
          <h2 id="scan-title">{{ selected.domain }}</h2>
          <button aria-label="Previous site" :disabled="position <= 0" @click="move(-1)">
            <ArrowLeft :size="19" />
          </button>
          <button
            aria-label="Next site"
            :disabled="position >= results.length - 1"
            @click="move(1)"
          >
            <ArrowRight :size="19" />
          </button>
          <button aria-label="Close" @click="dialog?.close()"><X :size="20" /></button>
        </div>
        <div class="detail">
          <div>
            <label class="history filter">
              <History :size="16" aria-hidden="true" />
              <span>History ({{ history.length }})</span>
              <select aria-label="Scan history" :value="selected.id" @change="selectAttempt">
                <option v-for="(scan, index) in history" :key="scan.id" :value="scan.id">
                  {{ stamp(scan.scannedAt) }} · {{ index === 0 ? "Latest" : label(scan.status) }}
                </option>
              </select>
              <ChevronDown :size="16" aria-hidden="true" />
            </label>
            <a
              v-if="selected.image"
              :href="selected.image"
              target="_blank"
              rel="noopener"
              class="shot"
              aria-label="Open full screenshot"
              ><img :src="selected.image" :alt="selected.domain + ' screenshot'"
            /></a>
            <div v-else class="shot"><span class="missing">No screenshot available</span></div>
            <p class="url">{{ selected.page || selected.origin }}</p>
            <div class="facts">
              <span class="badge" :data-state="selected.status">{{ label(selected.status) }}</span
              ><span v-if="selected.http">HTTP {{ selected.http }}</span
              ><span>{{ selected.elapsed }} ms</span>
            </div>
          </div>
          <div>
            <h3>Technologies · {{ selected.technologies.length }}</h3>
            <div v-for="t in selected.technologies" :key="t.slug" class="finding">
              <TechnologyIcon :name="t.icon" /><span>{{ t.name }}</span
              ><b>{{ t.version || "—" }}</b>
              <small>{{ t.sources.join(" · ") }}</small>
            </div>
            <p v-if="!selected.technologies.length">No technologies recorded.</p>
            <template v-if="Object.keys(selected.skipped).length">
              <h3>Skipped requests</h3>
              <p v-for="(n, key) in selected.skipped" :key="key" class="reason">
                {{ key }} <b>×{{ n }}</b>
              </p>
            </template>
          </div>
        </div>
      </template>
    </dialog>
  </section>
</template>
<style scoped lang="scss" src="./scans.scss"></style>
