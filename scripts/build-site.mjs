import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { marked } from "marked";

const root = new URL("../", import.meta.url);
const output = new URL("dist-site/", root);
const privacy = new URL("privacy/", output);

const style = `
body {
  max-width: 44rem;
  margin: 3rem auto;
  padding: 0 1.25rem;
  font: 1rem/1.6 system-ui, sans-serif;
  color: #242424;
  background: #f5f1e4;
}
h1, h2 { line-height: 1.2; }
h2 { margin-top: 2rem; }
li + li { margin-top: 0.5rem; }
a { color: #204677; }
`;

function page(title, content) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <style>${style}</style>
</head>
<body>
  <main>
${content}
  </main>
</body>
</html>
`;
}

const privacySource = await readFile(new URL("PRIVACY.md", root), "utf8");
const policy = marked.parse(privacySource, { gfm: false }).trimEnd();
const home = `<h1>DevSniff</h1>
<p><a href="/privacy/">Privacy policy</a></p>`;
const notFound = `<h1>DevSniff</h1>
<p>Page not found.</p>
<p><a href="/privacy/">DevSniff privacy policy</a></p>`;

await mkdir(privacy, { recursive: true });
await copyFile(new URL("public/logo.svg", root), new URL("favicon.svg", output));
await writeFile(new URL("index.html", output), page("DevSniff", home));
await writeFile(new URL("index.html", privacy), page("DevSniff privacy policy", policy));
await writeFile(new URL("404.html", output), page("DevSniff | Page not found", notFound));
