import path from "node:path";
import { crx } from "@crxjs/vite-plugin";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import zip from "vite-plugin-zip-pack";
import manifest from "./manifest.config.ts";
import pkg from "./package.json" with { type: "json" };

export default defineConfig(() => {
  const mode = process.env.MODE || "chrome";

  return {
    build: {
      target: "chrome106",
    },
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "src"),
      },
    },
    plugins: [
      vue(),
      crx({
        manifest,
        browser: mode.toLowerCase() === "firefox" ? "firefox" : "chrome",
      }),
      zip({ outDir: "release", outFileName: `crx-${pkg.name}-${pkg.version}.zip` }),
    ],
    server: {
      cors: {
        origin: [/chrome-extension:\/\//],
      },
    },
  };
});
