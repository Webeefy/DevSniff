import { readFileSync } from "node:fs";
import { copyFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { marked } from "marked";
import { defineNuxtConfig } from "nuxt/config";
import { storeInstallPath, storeUrls, type Store } from "./stores";

const stores = (Object.keys(storeUrls) as Store[]).flatMap((store) => {
  const url = storeUrls[store];
  return url ? [{ path: storeInstallPath(store), url }] : [];
});
const policy = readFileSync(new URL("../PRIVACY.md", import.meta.url), "utf8");

export default defineNuxtConfig({
  compatibilityDate: "2026-01-01",
  devtools: { enabled: false },
  telemetry: false,
  alias: { "@ui": join(import.meta.dirname, "../shared") },
  css: ["~/assets/styles/main.scss"],
  app: {
    head: {
      htmlAttrs: { lang: "en" },
      link: [{ rel: "icon", href: "/logo.svg" }],
      script: [
        {
          innerHTML: `try { const t = localStorage.getItem('devsniff-theme'); if(t === 'light' || t === 'dark') document.documentElement.dataset.theme = t } catch {}`,
        },
      ],
    },
  },
  vite: { define: { __PRIVACY_HTML__: JSON.stringify(marked.parse(policy, { gfm: false })) } },
  routeRules: Object.fromEntries(
    stores.map(({ path, url }) => [path, { redirect: { to: url, statusCode: 302 } }]),
  ),
  nitro: {
    prerender: { ignore: ["/install/"], routes: ["/privacy/", "/404"] },
    hooks: {
      async "prerender:done"() {
        const out = join(import.meta.dirname, ".output/public");
        await writeFile(
          join(out, "_redirects"),
          stores.map(({ path, url }) => path + " " + url + " 302\n").join(""),
        );
        await copyFile(join(out, "404/index.html"), join(out, "404.html"));
      },
    },
  },
});
