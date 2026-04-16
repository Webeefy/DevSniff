<script setup lang="ts">
// import HelloWorld from "@/components/HelloWorld.vue";
import { ref } from "vue";
const tab = ref<chrome.tabs.QueryInfo | null>(null);
// const domain = new URL(tab.url).hostname;
// const data = ref<any>(null);

// askPage();
// onMounted(async () => {
//   // const api = typeof browser !== "undefined" ? browser : chrome;
//   let test = await chrome.tabs.query({ active: true, currentWindow: true });
//   tab.value = test[0];

//   console.log(tab.value);
//   chrome.tabs.sendMessage(
//     tab.value.id,
//     { action: "getPageData" },
//     (response) => {
//       if (chrome.runtime.lastError) {
//         // document.getElementById("title").innerText =
//         console.log("Error: Content script not loaded.");
//         return;
//       }

//       console.log("Received data from content script:", response);

//       // // 3. Update the popup UI with the response
//       // document.getElementById("title").innerText = "Title: " + response.title;
//       // document.getElementById("h1").innerText = "H1: " + response.firstH1;
//     },
//   );
// });
</script>

<template>
  <h1>DevSniff</h1>
  <!-- <p>{{ test }}</p> -->
  <p>{{ tab?.url || "Tab is not defined" }}</p>

  <ul>
    <!-- <li></li> -->
  </ul>
  <!-- <div>
    <a href="https://vite.dev" target="_blank">
      <img src="@/assets/vite.svg" class="logo" alt="Vite logo" />
    </a>
    <a href="https://vuejs.org/" target="_blank">
      <img src="@/assets/vue.svg" class="logo vue" alt="Vue logo" />
    </a>
    <a href="https://crxjs.dev/vite-plugin" target="_blank">
      <img src="@/assets/crx.svg" class="logo crx" alt="crx logo" />
    </a>
  </div>
  <HelloWorld msg="Vite + Vue + CRXJS" /> -->
</template>

<style scoped>
.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: filter 300ms;
}
.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}
.logo.vue:hover {
  filter: drop-shadow(0 0 2em #42b883aa);
}
.logo.crx:hover {
  filter: drop-shadow(0 0 2em #f2bae4aa);
}
</style>
