import { defineManifest } from "@crxjs/vite-plugin";
import pkg from "./package.json";

export default defineManifest({
  manifest_version: 3,
  name: pkg.name,
  version: pkg.version,
  icons: {
    48: "public/logo.png",
  },
  action: {
    default_icon: {
      48: "public/logo.png",
    },
    default_popup: "src/popup/index.html",
  },
  background: {
    service_worker: "src/service-worker/index.ts",
  },
  content_scripts: [
    // Bridge script - runs in ISOLATED world with access to chrome.runtime
    {
      matches: ["<all_urls>"],
      js: ["src/content/bridge.ts"],
      run_at: "document_start",
      world: "ISOLATED",
    },
    // Main content script - runs in MAIN world for Vue/Nuxt detection
    {
      matches: ["<all_urls>"],
      js: ["src/content/main.ts"],
      run_at: "document_idle",
      world: "MAIN",
    },
  ],
  permissions: [
    // 'sidePanel',
    "activeTab",
    "scripting",
    "contentSettings",
    "storage",
    "tabs",
  ],
  // side_panel: {
  //   default_path: "src/sidepanel/index.html",
  // },
});
