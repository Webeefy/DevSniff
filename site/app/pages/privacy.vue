<script setup lang="ts">
declare const __PRIVACY_HTML__: string;
const policy = __PRIVACY_HTML__;
useHead({ title: "DevSniff privacy policy" });
</script>
<template>
  <!-- eslint-disable-next-line vue/no-v-html -- Build-time HTML from the repository's PRIVACY.md. -->
  <article class="article" v-html="policy"></article>
</template>
