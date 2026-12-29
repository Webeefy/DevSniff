<script setup lang="ts">
import TechnologyIcon from "@ui/TechnologyIcon.vue";
import type { Store } from "../../stores";
defineProps<{ preferred?: Store }>();
</script>
<template>
  <section class="wrap hero">
    <div class="marks" aria-hidden="true">
      <TechnologyIcon
        v-for="name in ['angular', 'react', 'vuedotjs', 'wordpress', 'nextdotjs', 'nginx']"
        :key="name"
        class="mark"
        :name="name"
      />
    </div>
    <h1>See what<br />websites run on.</h1>
    <p>
      Inspect frameworks, versions, analytics<br class="wide" />
      and server headers in one click.
    </p>
    <StoreLinks :preferred="preferred" featured />
  </section>
</template>
<style scoped lang="scss">
.hero {
  position: relative;
  text-align: center;
  padding: clamp(35px, 6svh, 85px) 0 clamp(56px, 8svh, 95px);
  p {
    color: var(--secondary);
    margin: 24px auto 30px;
    font: 1em/1.55 var(--mono);
    font-size: clamp(15px, 1.4vw, 19px);
    letter-spacing: -0.025em;
  }
}
.hero::before {
  content: "";
  position: absolute;
  inset: -40px 0 -120px;
  z-index: -1;
  background-image:
    linear-gradient(to right, var(--line) 1px, transparent 1px),
    linear-gradient(var(--line) 1px, transparent 1px);
  background-size: 40px 40px;
  opacity: 0.29;
  mask-image: radial-gradient(ellipse at center, transparent 26%, #000 55%, transparent 77%);
}
.marks {
  position: absolute;
  inset: 0;
  pointer-events: none;
  .mark {
    position: absolute;
    width: clamp(45px, 5vw, 66px);
    aspect-ratio: 1;
    padding: 1.05%;
    fill: var(--secondary);
    border: 1.5px solid color-mix(in srgb, var(--secondary) 52%, transparent);
    border-radius: 24%;
    background: var(--paper);
    &:nth-child(1),
    &:nth-child(4) {
      --rise: -7vw;
      top: 12%;
    }
    &:nth-child(2),
    &:nth-child(5) {
      --travel: 15vw;
      top: 41%;
    }
    &:nth-child(3),
    &:nth-child(6) {
      --rise: 7vw;
      top: 70%;
    }
    &:nth-child(1),
    &:nth-child(3) {
      left: 10%;
    }
    &:nth-child(4),
    &:nth-child(6) {
      right: 10%;
    }
    &:nth-child(2) {
      left: 3%;
    }
    &:nth-child(5) {
      right: 3%;
    }
  }
}
@supports (animation-timeline: scroll(root)) {
  @media (min-width: 761px) and (prefers-reduced-motion: no-preference) {
    .hero:not(:has(:focus-visible)) .mark {
      --side: -1;
      animation: spread linear both;
      animation-timeline: scroll(root);
      animation-range-end: var(--motion-end);
      &:nth-child(n + 4) {
        --side: 1;
      }
    }
  }
}
@keyframes spread {
  to {
    transform: translate(
        calc(var(--side) * min(var(--travel, 11vw), 220px)),
        clamp(-100px, var(--rise, 0px), 100px)
      )
      rotate(calc(var(--side) * 9deg));
  }
}
@media (max-width: 760px) {
  .marks,
  .wide {
    display: none;
  }
  .hero {
    padding: 38px 0 48px;
  }
  .hero p {
    max-width: 380px;
    text-wrap: balance;
  }
  .hero h1 {
    font-size: 11.2vw;
  }
}
@media (min-width: 761px) and (max-height: 840px) {
  .hero {
    padding: 4svh 0 6svh;
  }
  .hero h1 {
    font-size: clamp(56px, 8vw, 11svh);
  }
  .hero p {
    margin: 20px auto 24px;
  }
}
</style>
