import { defineManifest } from "@crxjs/vite-plugin";
import pkg from "./package.json" with { type: "json" };

export const createManifest = (firefox: boolean) =>
  defineManifest({
    manifest_version: 3,
    name: "DevSniff",
    description:
      "Identify frameworks, CMSs, libraries, analytics tags, and hosting technologies on the page you’re viewing.",
    homepage_url: "https://devsniff.webeefy.com/",
    version: pkg.version,
    icons: {
      48: "public/logo.png",
      128: "public/logo-128.png",
    },
    action: {
      default_icon: {
        16: "public/logo-16.png",
        32: "public/logo-32.png",
      },
      default_popup: "src/popup/index.html",
    },
    ...(firefox
      ? {
          background: { scripts: ["src/background.ts"] },
          browser_specific_settings: {
            gecko: {
              id: "devsniff@webeefy.com",
              strict_min_version: "153.0",
              data_collection_permissions: { required: ["none"] },
            },
          },
        }
      : {
          background: { service_worker: "src/background.ts", type: "module" },
          minimum_chrome_version: "106",
        }),
    permissions: ["activeTab", "scripting", "storage", "webNavigation", "webRequest"],
    host_permissions: ["http://*/*", "https://*/*"],
  });
