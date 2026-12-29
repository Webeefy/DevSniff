import type { AnalyticsStack, PageDetection } from "@/types/types";

type PageFunction = (...args: never[]) => unknown;
type AnalyticsWindow = Window & {
  google_tag_manager?: Record<string, unknown>;
  gtag?: unknown;
  dataLayer?: unknown;
  ym?: PageFunction & { a?: unknown };
  fbq?: PageFunction & { queue?: unknown };
};

// Runtime helpers must stay inside the function passed to executeScript.
export function detectAnalytics(): PageDetection<AnalyticsStack> {
  const url = window.location.href;
  const page = window as AnalyticsWindow;
  const stack: AnalyticsStack = {
    gtm: false,
    ga4: false,
    metrica: false,
    metaPixel: false,
    clarity: false,
    fathom: false,
  };

  function readPageSignal(read: () => boolean): boolean {
    try {
      return read();
    } catch {
      return false;
    }
  }

  function httpAsset(source: string): URL | undefined {
    try {
      const asset = new URL(source, document.baseURI);
      if (asset.protocol === "http:" || asset.protocol === "https:") return asset;
    } catch {
      // Ignore invalid URLs.
    }
  }

  function isJavaScript(script: HTMLScriptElement): boolean {
    return (
      !script.type ||
      script.type === "module" ||
      /^(?:application|text)\/javascript$/.test(script.type)
    );
  }

  const googleHosts = /^(?:www\.)?googletagmanager\.com$/;
  const gaHosts = /^(?:(?:www|region\d+)\.)?google-analytics\.com$/;
  const containerId = /^GTM-[A-Z\d]+$/;
  const measurementId = /^G-[A-Z\d]+$/;
  const isMeasurementId = (value: unknown): boolean =>
    typeof value === "string" && measurementId.test(value);

  try {
    const tags = Object.keys(page.google_tag_manager ?? {});
    stack.gtm = tags.some((id) => containerId.test(id));
    stack.ga4 = tags.some(isMeasurementId);

    const dataLayer = page.dataLayer;
    if (!stack.ga4 && typeof page.gtag === "function" && Array.isArray(dataLayer)) {
      stack.ga4 = dataLayer.some((entry) => entry?.[0] === "config" && isMeasurementId(entry[1]));
    }
  } catch {
    // Tag URLs can still identify Google products.
  }

  const scripts = Array.from(document.querySelectorAll<HTMLScriptElement>("script[src]")).filter(
    isJavaScript,
  );
  stack.fathom = scripts.some((script) => {
    if (!script.dataset.site?.trim()) return false;
    const asset = httpAsset(script.src);
    return asset?.hostname === "cdn.usefathom.com" && asset.pathname === "/script.js";
  });
  const resources = performance.getEntriesByType("resource").map((resource) => resource.name);
  let hasMetaScript = false;
  for (const source of new Set([...scripts.map((script) => script.src), ...resources])) {
    if (!/(?:googletagmanager|google-analytics|yandex|facebook|clarity)\./i.test(source)) continue;
    const asset = httpAsset(source);
    if (!asset) continue;

    const { hostname, pathname, searchParams } = asset;
    if (googleHosts.test(hostname) && /^\/(?:gtm\.js|gtag\/(?:js|destination))$/.test(pathname)) {
      const id = searchParams.get("id") ?? "";
      stack.gtm ||= pathname === "/gtm.js" && containerId.test(id);
      stack.ga4 ||= isMeasurementId(id);
    }
    if (gaHosts.test(hostname) && pathname === "/g/collect") {
      stack.ga4 ||= isMeasurementId(searchParams.get("tid"));
    }
    if (/^mc\.yandex\.(?:ru|com)$/.test(hostname)) {
      stack.metrica ||= /^\/(?:metrika\/(?:tag(?:_[\w-]+)?|watch)\.js|watch\/\d+)$/.test(pathname);
    }
    if (hostname === "connect.facebook.net") {
      hasMetaScript ||= /\/fbevents\.js$/.test(pathname);
      stack.metaPixel ||= /^\/signals\/config\/\d+$/.test(pathname);
    }
    if (/^(?:www\.)?facebook\.com$/.test(hostname) && /^\/tr\/?$/.test(pathname)) {
      stack.metaPixel ||= /^\d+$/.test(searchParams.get("id") ?? "");
    }
    if (/^(?:www\.)?clarity\.ms$/.test(hostname) && /^\/tag\/[a-z\d]+\/?$/i.test(pathname)) {
      stack.clarity = true;
    }
  }

  if (!stack.metrica) {
    stack.metrica = readPageSignal(() => {
      const metrica = page.ym;
      const queue = metrica?.a;
      return (
        typeof metrica === "function" &&
        Array.isArray(queue) &&
        queue.some((entry) => /^\d+$/.test(String(entry?.[0])) && entry?.[1] === "init")
      );
    });
  }
  const hasMetaRuntime = !stack.metaPixel && readPageSignal(() => typeof page.fbq === "function");
  if (hasMetaRuntime) {
    stack.metaPixel = readPageSignal(() => {
      const queue = page.fbq?.queue;
      return (
        Array.isArray(queue) &&
        queue.some((entry) => entry?.[0] === "init" && /^\d+$/.test(String(entry[1])))
      );
    });
  }
  const hasMetaLoader = hasMetaRuntime || hasMetaScript;
  if (stack.clarity && (stack.metaPixel || !hasMetaLoader)) return { url, stack };

  for (const script of Array.from(
    document.querySelectorAll<HTMLScriptElement>("script:not([src])"),
  )) {
    if (!isJavaScript(script)) continue;
    const source = script.textContent ?? "";
    if (hasMetaLoader && !stack.metaPixel) {
      stack.metaPixel = /\bfbq\s*\(\s*["']init["']\s*,\s*(?:["']\d+["']|\d+)\s*[,)]/.test(source);
    }
    if (!stack.clarity) {
      // The installed bootstrap can expose its project before the tag request is visible.
      stack.clarity =
        /https:\/\/(?:www\.)?clarity\.ms\/tag\//.test(source) &&
        /\(\s*window\s*,\s*document\s*,\s*["']clarity["']\s*,\s*["']script["']\s*,\s*["'][a-z\d]+["']/i.test(
          source,
        );
    }
    if (stack.clarity && (stack.metaPixel || !hasMetaLoader)) break;
  }

  return { url, stack };
}
