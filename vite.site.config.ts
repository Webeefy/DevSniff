import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { marked } from "marked";
import ts from "typescript";
import { defineConfig } from "vite";

const root = resolve(import.meta.dirname, "site");
const policyPath = resolve(import.meta.dirname, "PRIVACY.md");
const themePath = resolve(root, "theme.ts");
const logoPath = resolve(import.meta.dirname, "public/logo.svg");

const header = `<header class="topbar">
  <div class="wrap">
    <a class="brand" href="/"><img src="/logo.svg" alt="" width="28" height="28">DevSniff</a>
    <nav aria-label="Main navigation">
      <a href="/#detects">What it detects</a>
      <a href="/#stores">Browser stores</a>
      <details class="theme-control" hidden>
        <summary aria-label="Theme" title="Change theme"><span aria-hidden="true">◐</span></summary>
        <div class="theme-options" role="group" aria-label="Theme">
          <button type="button" value="system" aria-pressed="true"><span aria-hidden="true">◐</span> System</button>
          <button type="button" value="light" aria-pressed="false"><span aria-hidden="true">☼</span> Light</button>
          <button type="button" value="dark" aria-pressed="false"><span aria-hidden="true">☾</span> Dark</button>
        </div>
      </details>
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
  publicDir: false,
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
  plugins: [{
    name: "devsniff-site",
    configureServer(server) {
      server.middlewares.use("/logo.svg", async (_request, response, next) => {
        try {
          response.setHeader("Content-Type", "image/svg+xml");
          response.end(await readFile(logoPath));
        } catch (error) {
          next(error);
        }
      });
    },
    async generateBundle() {
      this.emitFile({ type: "asset", fileName: "logo.svg", source: await readFile(logoPath) });
    },
    transformIndexHtml: {
      order: "pre",
      async handler(html) {
        const theme = ts.transpileModule(await readFile(themePath, "utf8"), {
          compilerOptions: { target: ts.ScriptTarget.ES2020, removeComments: true },
        }).outputText;
        const head = `<script>${theme}</script>
  <link rel="icon" type="image/svg+xml" href="/logo.svg">
  <link rel="stylesheet" href="/style.css">`;
        const page = html
          .replace("<!-- site:head -->", () => head)
          .replace("<!-- site:header -->", () => header)
          .replace("<!-- site:footer -->", () => footer);

        if (!page.includes("<!-- site:policy -->")) return page;
        const policy = await marked.parse(await readFile(policyPath, "utf8"), { gfm: false });
        return page.replace("<!-- site:policy -->", () => policy.trimEnd());
      },
    },
  }],
});
