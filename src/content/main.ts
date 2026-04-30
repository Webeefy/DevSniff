import type { DevStack } from "../types/types";

import { detectVue } from "./detect/detectVue";
import { detectNuxt } from "./detect/detectNuxt";
import { getDomain } from "@/utils/storage";

/**
 * Main Content Script (MAIN world)
 * Detects Vue/Nuxt frameworks and sends detection results to bridge script
 * Bridge handles chrome.runtime communication
 */

const main = async () => {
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

  // Get domain and send devStack to bridge script via postMessage
  try {
    const domain = getDomain(window.location.href);
    if (domain) {
      // Send to bridge script (ISOLATED world) which has access to chrome.runtime
      window.postMessage(
        {
          type: "DEVSNIFF_DEVSTACK",
          domain,
          devStack,
        },
        "*"
      );
      console.log(`Sent devStack for domain: ${domain}`);
    }
  } catch (err) {
    console.error("Failed to send devStack:", err);
  }
};

// Run detection after DOM is ready
setTimeout(main, 1000);
