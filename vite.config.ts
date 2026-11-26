import path from "node:path";
import { crx } from "@crxjs/vite-plugin";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import zip from "vite-plugin-zip-pack";
import { createManifest } from "./manifest.config.ts";
import pkg from "./package.json" with { type: "json" };

export default defineConfig(({ mode }) => {
  const firefox = (process.env.MODE ?? mode).toLowerCase() === "firefox";
  const outDir = firefox ? "dist-firefox" : "dist";

  return {
    build: {
      target: firefox ? "firefox153" : "chrome106",
      outDir,
    },
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "src"),
      },
    },
    plugins: [
      vue(),
      crx({
        manifest: createManifest(firefox),
        browser: firefox ? "firefox" : "chrome",
      }),
      zip({
        inDir: outDir,
        outDir: "release",
        outFileName: `${firefox ? "firefox" : "crx"}-${pkg.name}-${pkg.version}.zip`,
      }),
    ],
    server: {
      cors: {
        origin: [firefox ? /moz-extension:\/\// : /chrome-extension:\/\//],
      },
    },
  };
});
