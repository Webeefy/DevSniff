import { resolve } from "node:path";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  root: "docs",
  publicDir: "../public",
  plugins: [vue()],
  build: {
    outDir: "../dist-design",
    emptyOutDir: true,
    rolldownOptions: { input: resolve(import.meta.dirname, "docs/design-preview.html") },
  },
});
