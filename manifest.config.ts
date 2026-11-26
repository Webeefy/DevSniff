import { defineManifest } from "@crxjs/vite-plugin";
import pkg from "./package.json" with { type: "json" };

export default defineManifest({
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
  background: {
    service_worker: "src/background.ts",
    type: "module",
  },
  minimum_chrome_version: "106",
  permissions: ["activeTab", "scripting", "storage", "webNavigation"],
  host_permissions: ["http://*/*", "https://*/*"],
});
