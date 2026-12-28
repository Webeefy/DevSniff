import { type Store } from "./stores";

export function detectStore(
  userAgent: string,
  brands: readonly { brand: string }[] = [],
): Store | undefined {
  const desktop = !/Android|iPhone|iPad|iPod|Mobile/i.test(userAgent);
  if (!desktop) return;
  if (/Firefox\//i.test(userAgent)) return "firefox";
  if (brands.some(({ brand }) => brand === "Microsoft Edge") || /\bEdg\//i.test(userAgent)) {
    return "edge";
  }

  if (
    brands.some(({ brand }) => brand === "Chromium" || brand === "Google Chrome") ||
    /(?:Chrome|Chromium)\//i.test(userAgent)
  ) {
    return "chrome";
  }
}
