import { fileURLToPath } from "node:url";
import { loadEnv } from "vite";
import { defineConfig } from "wxt";

const root = fileURLToPath(new URL(".", import.meta.url));
const env = loadEnv("development", root, "DEVSNIFF_");
const binaries: Record<string, string> = {};
if (env.DEVSNIFF_CHROMIUM_BINARY) binaries.chrome = env.DEVSNIFF_CHROMIUM_BINARY;
if (env.DEVSNIFF_FIREFOX_BINARY) binaries.firefox = env.DEVSNIFF_FIREFOX_BINARY;

const braveOptions =
  env.DEVSNIFF_BRAVE_MINIMAL === "1"
    ? {
        chromiumArgs: ["--disable-features=AIChat,BraveVPN"],
        chromiumPref: {
          "brave.wallet.show_wallet_icon_on_toolbar": false,
          "brave.rewards.enabled": false,
          "brave.rewards.show_brave_rewards_button_in_location_bar": false,
          "brave.new_tab_page.hide_all_widgets": true,
          "brave.new_tab_page.show_branded_background_image": false,
          "brave.new_tab_page.show_brave_news": false,
          "brave.new_tab_page.show_rewards": false,
        },
      }
    : {};

export default defineConfig({
  srcDir: "src",
  manifestVersion: 3,
  modules: ["@wxt-dev/module-vue"],
  imports: false,
  outDir: "release",
  zip: { zipSources: false },
  hooks: {
    "zip:extension:start": ({ config }) => {
      const prefix = config.browser === "firefox" ? "firefox" : "crx";
      config.zip.artifactTemplate = `${prefix}-{{name}}-{{version}}.zip`;
    },
  },
  manifest: ({ browser }) => ({
    name: "DevSniff",
    description:
      "Identify frameworks, CMSs, libraries, analytics tags, and hosting technologies on the page you’re viewing.",
    homepage_url: "https://devsniff.webeefy.com/",
    icons: {
      48: "logo.png",
      128: "logo-128.png",
    },
    action: {
      default_icon: {
        16: "logo-16.png",
        32: "logo-32.png",
      },
    },
    ...(browser === "firefox"
      ? {
          browser_specific_settings: {
            gecko: {
              id: "devsniff@webeefy.com",
              strict_min_version: "153.0",
              data_collection_permissions: { required: ["none"] },
            },
          },
        }
      : { minimum_chrome_version: "106" }),
    permissions: ["activeTab", "scripting", "storage", "webNavigation", "webRequest"],
    host_permissions: ["http://*/*", "https://*/*"],
  }),
  vite: ({ browser }) => ({
    build: { target: browser === "firefox" ? "firefox153" : "chrome106" },
  }),
  webExt: { binaries, ...braveOptions },
});
