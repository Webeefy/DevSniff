import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { Page } from "playwright";

export const viewport = { width: 1440, height: 900 };

export async function saveScreenshot(page: Page, path: string) {
  const capturedAt = new Date().toISOString();
  const jpeg = await page.screenshot({ type: "jpeg", quality: 75, fullPage: false, timeout: 3000 });
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, jpeg, { mode: 0o600 });
  return { path, bytes: jpeg.length, ...viewport, capturedAt };
}
