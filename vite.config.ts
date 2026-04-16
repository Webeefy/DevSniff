import path from "node:path";
import { crx } from "@crxjs/vite-plugin";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import zip from "vite-plugin-zip-pack";
import manifest from "./manifest.config.ts";
import { name, version } from "./package.json";

export default defineConfig(() => {
  const mode = process.env.MODE || "chrome";

  return {
    resolve: {
      alias: {
        "@": `${path.resolve(__dirname, "src")}`,
      },
    },
    plugins: [
      vue(),
      crx({
        manifest,
        browser: mode.toLowerCase() === "firefox" ? "firefox" : "chrome",
      }),
      zip({ outDir: "release", outFileName: `crx-${name}-${version}.zip` }),
    ],
    server: {
      cors: {
        origin: [/chrome-extension:\/\//],
      },
    },
  };
});
