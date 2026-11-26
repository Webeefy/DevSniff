import { defineManifest } from "@crxjs/vite-plugin";
import pkg from "./package.json" with { type: "json" };

export const createManifest = (firefox: boolean) => defineManifest({
  manifest_version: 3,
  name: pkg.name,
  version: pkg.version,
  icons: {
    48: "public/logo.png",
  },
  action: {
    default_icon: {
      16: "public/logo-16.png",
      32: "public/logo-32.png",
    },
    default_popup: "src/popup/index.html",
  },
  ...(firefox ? {
    background: { scripts: ["src/background.ts"] },
    browser_specific_settings: {
      gecko: {
        id: "devsniff@lekcrg.github.io",
        strict_min_version: "153.0",
        data_collection_permissions: { required: ["none"], optional: ["browsingActivity"] },
      },
    },
  } : {
    background: { service_worker: "src/background.ts", type: "module" },
    minimum_chrome_version: "106",
  }),
  permissions: ["activeTab", "scripting", "storage", "webNavigation", "webRequest"],
  host_permissions: ["http://*/*", "https://*/*"],
});
