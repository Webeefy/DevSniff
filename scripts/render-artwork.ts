import { execFileSync } from "node:child_process";
import { dirname, basename } from "node:path";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";
import { createServer } from "vite";
import { artworks, type Artwork } from "../docs/design/artworks.ts";

const screenshots = {
  screenshot: "docs/chrome-web-store/screenshots/01-overview.png",
  toolbar: "docs/chrome-web-store/screenshots/02-toolbar.png",
  versions: "docs/chrome-web-store/screenshots/03-versions.png",
  server: "docs/chrome-web-store/screenshots/04-server-hosting.png",
  themes: "docs/chrome-web-store/screenshots/05-themes.png",
} as const;

const readme = {
  readmeOverview: "docs/readme/overview.png",
  readmeToolbar: "docs/readme/toolbar.png",
  readmeAppearance: "docs/readme/appearance.png",
} as const;

const outputs = {
  ...screenshots,
  tagline: "docs/chrome-web-store/small-promo-tile.png",
  large: "docs/chrome-web-store/marquee.png",
  link: "site/public/social-preview.png",
} satisfies Partial<Record<Artwork, string>>;

function ffmpeg(input: Buffer, ...args: string[]) {
  return execFileSync("ffmpeg", ["-loglevel", "error", ...args, "pipe:1"], {
    input,
    maxBuffer: 16 * 1024 * 1024,
  });
}

function finish(png: Buffer, width: number, height: number, kind: "overview" | "art" | "badge") {
  const badge = kind === "badge";
  const format = badge ? "rgba" : "rgb24";
  const channels = badge ? 4 : 3;
  const stride = width * channels;
  const pixels = ffmpeg(
    png,
    "-i",
    "pipe:0",
    "-vf",
    `scale=${width}:${height}:flags=lanczos+accurate_rnd+full_chroma_int,format=${format}`,
    "-f",
    "rawvideo",
  );
  if (pixels.length !== stride * height) throw new Error("Unexpected image size");
  // A clipped preview can still have the correct dimensions. Check both grid margins.
  if (!badge) {
    const top = pixels.subarray(10 * stride, 11 * stride);
    const bottom = (height - 11) * stride;
    if (top.some((value, i) => Math.abs(value - pixels[bottom + i]) > 24)) {
      throw new Error("Artwork edges do not match. Check for a clipped preview.");
    }
  }
  const result = Buffer.from(pixels);
  // Limit sharpening to the browser frame or badge contents. Leave the grid and alpha alone.
  const scale = width / artworks.screenshot.width;
  const extra = (height - artworks.screenshot.height * scale) / 2;
  const [left, top, right, bottom] =
    kind === "overview"
      ? [90 * scale, 90 * scale + extra, 90 * scale, 95 * scale + extra].map(Math.round)
      : badge
        ? [16, 10, 16, 10]
        : [2, 2, 2, 2];
  const amount = badge ? 0.34 : 0.48;
  for (let y = top; y < height - bottom; y++) {
    for (let x = left; x < width - right; x++) {
      for (let channel = 0; channel < 3; channel++) {
        const i = y * stride + x * channels + channel;
        const center = pixels[i];
        const a = pixels[i - channels],
          b = pixels[i + channels],
          c = pixels[i - stride],
          d = pixels[i + stride];
        const low = Math.min(center, a, b, c, d);
        const high = Math.max(center, a, b, c, d);
        if (kind === "art" && high - low < 32) continue;
        // Clamp to the adjacent colors to avoid bright or dark outlines.
        const detail = center - (a + b + c + d) / 4;
        result[i] = Math.round(Math.max(low, Math.min(high, center + amount * detail)));
      }
    }
  }
  return ffmpeg(
    result,
    "-f",
    "rawvideo",
    "-pixel_format",
    format,
    "-video_size",
    `${width}x${height}`,
    "-i",
    "pipe:0",
    "-compression_level",
    "9",
    "-c:v",
    "png",
    "-f",
    "image2pipe",
  );
}

async function render(readmeOnly: boolean) {
  const images = new Map<string, Buffer>();
  const server = await createServer({
    configFile: "vite.design.config.ts",
    server: { host: "127.0.0.1", port: 0, hmr: false },
  });
  try {
    await server.listen();
    const browser = await chromium.launch();
    try {
      const url = server.resolvedUrls?.local[0];
      if (!url) throw new Error("Design preview is unavailable");
      const readmeBatch = { files: readme, scale: 4, firefox: false };
      const storeBatches = [
        { files: outputs, scale: 3, firefox: false },
        { files: screenshots, scale: 4, firefox: true },
      ];
      for (const { files, scale, firefox } of readmeOnly
        ? [readmeBatch]
        : [readmeBatch, ...storeBatches]) {
        const page = await browser.newPage({
          viewport: { width: 1600, height: 1100 },
          deviceScaleFactor: scale,
        });
        await page.goto(new URL("design-preview.html", url).href);
        const dialog = page.getByRole("dialog");
        const scene = dialog.locator(".scene");
        for (const [key, file] of Object.entries(files)) {
          const art = artworks[key as keyof typeof outputs | keyof typeof readme];
          const width = firefox ? 2400 : "exportWidth" in art ? art.exportWidth : art.width;
          const height = firefox ? 1800 : Math.round((art.height * width) / art.width);
          const path = firefox ? "docs/firefox-addons/screenshots/" + basename(file) : file;
          await page.getByLabel("Inspect " + art.title, { exact: true }).click();
          if (firefox) await dialog.getByText("Firefox 4:3").click();
          await dialog.getByText("100%", { exact: true }).click();
          await page.evaluate(() => document.fonts.ready);
          const png = await scene.screenshot({ animations: "disabled" });
          if (
            png.readUInt32BE(16) !== art.width * scale ||
            png.readUInt32BE(20) !== (firefox ? 960 : art.height) * scale
          )
            throw new Error(`Unexpected preview size for ${art.title}`);
          images.set(
            path,
            finish(
              png,
              width,
              height,
              key === "screenshot" || key === "readmeOverview" ? "overview" : "art",
            ),
          );
          await dialog.getByText("Close", { exact: true }).click();
        }
        await page.close();
      }
    } finally {
      await browser.close();
    }
  } finally {
    await server.close();
  }
  if (readmeOnly) return images;
  for (const name of ["chrome", "firefox", "edge"]) {
    const source = readFileSync(`docs/design/store-badges/${name}.png`);
    images.set(`docs/store-badges/${name}.png`, finish(source, 316, 104, "badge"));
  }
  return images;
}

for (const [path, png] of await render(process.argv.includes("--readme"))) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, png);
  console.log(path);
}
