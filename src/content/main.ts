import type { DevStack } from "../types/types";

import { detectVue } from "./detect/detectVue";
import { detectNuxt } from "./detect/detectNuxt";

const main = () => {
  const devStack: DevStack = {};
  devStack.vue = detectVue();

  if (devStack.vue) {
    const nuxtResult = detectNuxt();
    if (nuxtResult) {
      devStack.nuxt = nuxtResult?.nuxt || false;
      devStack.vue = nuxtResult?.vue || devStack.vue;
    }
  }

  console.log(
    "%cDevSniff%c:",
    "background: #ff8c00; color: #000; font-weight: 700; padding: 1px 6px; border-radius: 4px;",
    "color: inherit;",
    devStack,
  );

  // chrome.storage.local.set({ devStack });

  // Listen for messages from the popup
  // chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  //   if (request.action === "getPageData") {
  //     console.log("Received request for page data from popup");
  //     // Scrape whatever you need from the DOM
  //     const data = {
  //       title: document.title,
  //       firstH1: document.querySelector("h1")?.innerText || "No H1 found",
  //     };

  //     // Send the data back to the popup
  //     sendResponse(data);
  //   }
  // });
  // content.js
  if (chrome && chrome.runtime && chrome.runtime.onMessage) {
    console.log("Content script loaded in the correct context!");
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === "getPageData") {
        sendResponse({ data: document.body.innerText.substring(0, 50) });
      }
    });
  } else {
    console.error(
      "Wrong context! This script is not running as a proper content script.",
    );
  }
};

setTimeout(main, 1000);
