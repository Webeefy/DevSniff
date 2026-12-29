<script setup lang="ts">
defineProps<{ title: string }>();
</script>
<template>
  <div class="example" :class="title.toLowerCase()" aria-hidden="true">
    <template v-if="title === 'Forma'">
      <div>
        <strong>Forma<sup>®</sup></strong
        ><span>Work &nbsp; Studio &nbsp; Contact</span>
      </div>
      <img draggable="false" src="./forma.webp" width="960" height="960" alt="" />
      <div><span>01 / 04</span><span>Alba — Table lamp</span></div>
    </template>
    <template v-else-if="title === 'Objects'">
      <div><strong>Objects</strong><span>Shop &nbsp; About &nbsp; Bag (0)</span></div>
      <img draggable="false" src="./loop.svg" alt="" />
      <div><span>Loop vase · Clay</span><span>$84.00</span></div>
    </template>
    <template v-else-if="title === 'Journal'">
      <div><strong>Journal</strong><span>Travel &nbsp; Culture &nbsp; Archive</span></div>
      <img draggable="false" src="./coast.svg" alt="" />
      <div><span>Issue 08</span><span>The Quiet Coast</span></div>
    </template>
    <template v-else>
      <div><strong>Metric</strong><span>Overview &nbsp; Reports</span></div>
      <section>
        <span>Unique visitors</span>
        <b>24,816 <small>↗ 18.2%</small></b>
        <svg viewBox="0 0 320 144" preserveAspectRatio="none">
          <defs>
            <linearGradient id="area" x2="0" y2="1">
              <stop stop-color="#637bff" stop-opacity=".42" />
              <stop offset="1" stop-color="#637bff" stop-opacity="0" />
            </linearGradient>
          </defs>
          <path
            v-for="y in [12, 50, 88, 126]"
            :key="y"
            :d="`M0 ${y}h320`"
            stroke="currentColor"
            opacity=".14"
            stroke-dasharray="4 4"
          />
          <path
            d="M0 114 21 91 37 102 66 64 87 85 105 81 137 47 162 65 193 30 217 49 231 42 254 62 280 32 296 38 320 8V144H0Z"
            fill="url(#area)"
          />
          <path
            d="M0 114 21 91 37 102 66 64 87 85 105 81 137 47 162 65 193 30 217 49 231 42 254 62 280 32 296 38 320 8"
            stroke="#7186ff"
            stroke-width="3"
            stroke-linejoin="round"
            fill="none"
          />
        </svg>
        <footer>Jun 1 <span>Jun 15</span> Jun 30</footer>
      </section>
      <div><span>Audience overview</span><span>Last 30 days</span></div>
    </template>
  </div>
</template>
<style scoped lang="scss">
.example {
  user-select: none;
  width: calc(100% - 366px);
  min-width: 276px;
  padding: 20px 0 20px 28px;
  color: #282622;
  font:
    500 13px/1.2 Arial,
    sans-serif;
  div {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  strong {
    line-height: 1.2;
    font-size: 36px;
    letter-spacing: -0.02em;
  }
  sup {
    vertical-align: top;
    margin-left: 0.12em;
    font-size: 0.45em;
    line-height: 1.65;
  }
  img,
  section {
    display: block;
    width: 100%;
    --photo-height: clamp(220px, 50svh - 130px, 330px);
    height: var(--photo-height);
    object-fit: cover;
    margin: 18px 0 13px;
  }
  &.forma img {
    // Keep the top of the shade in view as the frame gets shorter.
    object-position: 50% min(0px, 50% + (330px - var(--photo-height)) / 2);
  }
}

@media (prefers-reduced-motion: no-preference) {
  .example {
    animation: appear 220ms ease-out;
  }
  @keyframes appear {
    from {
      opacity: 0;
      transform: translateY(4px);
    }
  }
}
.objects {
  color: light-dark(#78371e, #ffe5cc);
}
.journal {
  color: light-dark(#213e36, #eeebce);
  strong {
    font-family: Georgia, serif;
    font-weight: normal;
    letter-spacing: normal;
  }
  > div:last-child span:last-child {
    font:
      italic 16px Georgia,
      serif;
  }
}
.metric {
  color: light-dark(#161e39, #eef0ff);

  section {
    background: light-dark(white, #202842);
    border: 1px solid #8794cc44;
    border-radius: 14px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  b {
    font-size: 30px;
    letter-spacing: -0.04em;
  }
  small {
    font-size: 13px;
    color: light-dark(#126a4e, #79edbf);
    letter-spacing: 0;
  }
  svg {
    flex: 1;
    min-height: 0;
    width: 100%;
  }
  footer {
    display: flex;
    justify-content: space-between;
  }
}
@media (max-width: 980px) {
  .example {
    min-width: 0;
    padding-left: 20px;
  }
  .example div:first-child span {
    display: none;
  }
}
@media (max-width: 700px) {
  .example {
    width: 100%;
    height: 100%;
    padding: 12px 16px 16px;
    display: grid;
    grid-template-columns: auto 1fr;
    grid-template-rows: auto minmax(0, 1fr);
    row-gap: 12px;
  }
  .example strong {
    font-size: 30px;
  }
  .example div:last-child {
    grid-area: 1 / 2;
    justify-content: flex-end;
    font-size: 12px;
    span:first-child {
      display: none;
    }
  }
  .example section {
    grid-column: 1 / -1;
    height: 100%;
    margin: 0;
    padding: 12px;
    gap: 4px;
  }
  .example img {
    grid-column: 1 / -1;
    height: 100%;
    margin: 0;
  }
  .example.objects img,
  .example.journal img {
    height: var(--preview-height, 100%);
    align-self: start;
  }
  .example.objects img {
    object-position: 50% 32%;
  }
  .example.journal img {
    object-position: 50% 40%;
  }
  .example.forma img {
    // Crop the empty space above the shade on narrow screens.
    --crop: clamp(0px, 480px - 100vw, 36px);
    height: calc(100% + var(--crop));
    margin: calc(-1 * var(--crop)) 0 0;
    clip-path: inset(var(--crop) 0 0);
    object-position: 50% 24%;
  }
}
</style>
