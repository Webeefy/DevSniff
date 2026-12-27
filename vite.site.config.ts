import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { marked } from "marked";
import ts from "typescript";
import { type Connect, defineConfig } from "vite";
import { storeInstallPath, storeUrls, type Store } from "./site/stores.ts";

const root = resolve(import.meta.dirname, "site");
const policyPath = resolve(import.meta.dirname, "PRIVACY.md");
const themePath = resolve(root, "theme.ts");
const logoPath = resolve(import.meta.dirname, "public/logo.svg");
const storeRedirects = new Map<string, string>();

for (const store of Object.keys(storeUrls) as Store[]) {
  const url = storeUrls[store];
  if (url) storeRedirects.set(storeInstallPath(store), url);
}

const redirectToStore: Connect.NextHandleFunction = (request, response, next) => {
  const path = request.url?.split("?")[0];
  const destination = path && storeRedirects.get(path);
  if (!destination) return next();

  response.writeHead(302, { Location: destination }).end();
};

const header = `<header class="topbar">
  <div class="wrap">
    <a class="brand" href="/"><img src="/logo.svg" alt="" width="28" height="28">DevSniff</a>
    <nav aria-label="Main navigation">
      <a href="/#detects">What it detects</a>
      <a href="/#stores">Browser stores</a>
      <button class="theme-control" type="button" hidden><span aria-hidden="true"></span></button>
    </nav>
  </div>
</header>`;

const footer = `<footer class="footer">
  <div class="wrap">
    <p>DevSniff</p>
    <a href="/privacy/">Privacy policy</a>
  </div>
</footer>`;

export default defineConfig({
  root,
  build: {
    outDir: resolve(import.meta.dirname, "dist-site"),
    emptyOutDir: true,
    rollupOptions: {
      input: [
        resolve(root, "index.html"),
        resolve(root, "privacy/index.html"),
        resolve(root, "404.html"),
      ],
    },
  },
  plugins: [
    {
      name: "devsniff-site",
      configureServer(server) {
        server.middlewares.use(redirectToStore);
        server.middlewares.use("/logo.svg", async (_request, response, next) => {
          try {
            response.setHeader("Content-Type", "image/svg+xml");
            response.end(await readFile(logoPath));
          } catch (error) {
            next(error);
          }
        });
      },
      configurePreviewServer(server) {
        server.middlewares.use(redirectToStore);
      },
      async generateBundle() {
        this.emitFile({ type: "asset", fileName: "logo.svg", source: await readFile(logoPath) });
        const redirects = Array.from(storeRedirects, ([path, url]) => `${path} ${url} 302`);
        this.emitFile({
          type: "asset",
          fileName: "_redirects",
          source: redirects.join("\n") + "\n",
        });
      },
      transformIndexHtml: {
        order: "pre",
        async handler(html) {
          const theme = ts.transpileModule(await readFile(themePath, "utf8"), {
            compilerOptions: { target: ts.ScriptTarget.ES2020, removeComments: true },
          }).outputText;
          const head = `<script>${theme}</script>
  <link rel="icon" type="image/svg+xml" href="/logo.svg">
  <link rel="stylesheet" href="/style.scss">`;
          const page = html
            .replace("<!-- site:head -->", () => head)
            .replace("<!-- site:header -->", () => header)
            .replace("<!-- site:footer -->", () => footer);

          if (!page.includes("<!-- site:policy -->")) return page;
          const policy = await marked.parse(await readFile(policyPath, "utf8"), { gfm: false });
          return page.replace("<!-- site:policy -->", () => policy.trimEnd());
        },
      },
    },
  ],
});
