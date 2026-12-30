import { setTimeout as delay } from "node:timers/promises";
import type { Browser, Page } from "playwright";
import { detectPage } from "../../src/content/detectPage.ts";
import { detectSupplemental } from "../../src/content/detectSupplemental.ts";
import { detectAnalytics } from "../../src/content/detectAnalytics.ts";
import { readReactVersion } from "../../src/content/readReactVersion.ts";
import { readWordPressVersion } from "../../src/content/readWordPressVersion.ts";
import { detectServerHosting } from "../../src/serverHosting.ts";
import { startTunnel } from "./tunnel.ts";
import { saveScreenshot, viewport } from "./screenshot.ts";
import { publicReader, restrictNetwork, userAgent, type Reader } from "./network.ts";

type Finding = { id: string; version?: string; sources: string[] };
export type Observation = {
  outcome:
    | "success"
    | "partial"
    | "blocked"
    | "login"
    | "policy"
    | "restricted"
    | "http_error"
    | "network_error"
    | "timeout"
    | "changed"
    | "detector_error"
    | "unsupported";
  screenshot?: Awaited<ReturnType<typeof saveScreenshot>>;
  screenshotFailed?: boolean;
  skipped?: Record<string, number>;
  finalPage?: string;
  status?: number;
  findings: Finding[];
};

async function versions(page: Page, findings: Map<string, Finding>) {
  const missing = (id: string) => findings.has(id) && !findings.get(id)?.version;
  if (!missing("react") && !missing("wordpress")) return;
  const session = await page.context().newCDPSession(page);
  const { frameTree } = await session.send("Page.getFrameTree");
  const { executionContextId } = await session.send("Page.createIsolatedWorld", {
    frameId: frameTree.frame.id,
  });
  const url = JSON.stringify(page.url().split("#")[0]);
  for (const [id, reader] of [
    ["react", readReactVersion],
    ["wordpress", readWordPressVersion],
  ] as const) {
    if (!missing(id)) continue;
    const { result } = await session.send("Runtime.evaluate", {
      contextId: executionContextId,
      expression: "(" + reader.toString() + ")(" + url + ")",
      awaitPromise: true,
      returnByValue: true,
    });
    const match = findings.get(id);
    if (match && typeof result.value === "string") {
      match.version = result.value;
      match.sources.push(reader.name);
    }
  }
}

async function inspect(page: Page, headers: Record<string, string>) {
  const findings = new Map<string, Finding>();
  for (const { id, source } of detectServerHosting(
    Object.entries(headers).map(([name, value]) => ({ name, value })),
  )) {
    findings.set(id, { id, sources: [source] });
  }
  function collect<K extends string>(
    source: string,
    stack: Record<K, boolean | { version: string }>,
  ) {
    for (const [id, value] of Object.entries(stack)) {
      if (!value) continue;
      const item: Finding = findings.get(id) ?? { id, sources: [source + "." + id] };
      if (
        typeof value === "object" &&
        "version" in value &&
        typeof value.version === "string" &&
        /^[\w.+-]{1,64}$/.test(value.version)
      )
        item.version = value.version;
      findings.set(id, item);
    }
  }
  const start = Date.now();
  for (const ms of [0, 300, 1200]) {
    await delay(Math.max(0, start + ms - Date.now()));
    const core = await page.evaluate(detectPage, false);
    collect("core", core.stack);
    collect(
      "supplemental",
      (await page.evaluate(detectSupplemental, !!core.stack.wordpress)).stack,
    );
    collect("analytics", (await page.evaluate(detectAnalytics)).stack);
  }
  await versions(page, findings);
  return [...findings.values()];
}

export async function scan(
  browser: Browser,
  origin: string,
  options: { read?: Reader; tunnelDns?: boolean; screenshotPath?: string } = {},
): Promise<Observation> {
  const controller = new AbortController();
  const allowed = new Map<string, string>();
  const read = options.read ?? publicReader(allowed, !!options.tunnelDns);
  const proxy = await startTunnel(allowed, controller.signal);
  const context = await browser
    .newContext({
      viewport,
      serviceWorkers: "block",
      acceptDownloads: false,
      userAgent,
      proxy: { server: proxy, bypass: "<-loopback>" },
    })
    .catch((error) => {
      controller.abort();
      throw error;
    });
  const timer = setTimeout(() => {
    controller.abort();
    void context.close().catch(() => {});
  }, 25000);
  const result: Observation = { outcome: "network_error", findings: [] };
  let rendered: Page | undefined;
  try {
    await context.routeWebSocket("**/*", (socket) => socket.close());
    const page = await context.newPage();
    const state = await restrictNetwork(page, read, controller.signal);
    result.skipped = state.skipped;
    context.on("page", (popup) => {
      if (popup !== page) void popup.close().catch(() => {});
    });
    const response = await page
      .goto(origin, { waitUntil: "domcontentloaded", timeout: 18000 })
      .catch((error) => {
        if (state.restricted) result.outcome = "restricted";
        else if (state.denied) result.outcome = "policy";
        else if (error.name === "TimeoutError") result.outcome = "timeout";
        return null;
      });
    if (!response) {
      if (result.outcome === "timeout" && /^https?:/.test(page.url())) rendered = page;
      return result;
    }
    const url = new URL(response.url());
    result.finalPage = url.origin + url.pathname;
    result.status = response.status();
    const headers = response.headers();
    rendered = page;
    const stop = (outcome: Observation["outcome"]) => {
      result.outcome = outcome;
      return result;
    };
    if (result.status === 401) return stop("login");
    if ([403, 429].includes(result.status) || headers["cf-mitigated"] === "challenge")
      return stop("blocked");
    if (!response.ok()) return stop("http_error");
    if (!headers["content-type"]?.includes("text/html")) return stop("unsupported");
    const root = await page.evaluateHandle(() => document);
    const unchanged = async () =>
      page.url().split("#")[0] === response.url().split("#")[0] &&
      (await root.evaluate((node) => node === document).catch(() => false));
    if (!(await unchanged())) return stop("changed");
    result.outcome = "detector_error";
    const findings = await inspect(page, headers);
    if (!(await unchanged())) return stop("changed");
    if (
      await page
        .locator("#challenge-form, #cf-challenge-running, iframe[src*='challenges.cloudflare.com']")
        .count()
    )
      return stop("blocked");
    if (
      /\/(login|signin|sign-in)(\/|$)/i.test(url.pathname) ||
      (await page.locator('input[type="password"]:visible').count())
    )
      return stop("login");
    result.findings = findings;
    return stop("success");
  } catch {
    if (controller.signal.aborted) result.outcome = "timeout";
    return result;
  } finally {
    clearTimeout(timer);
    if (rendered && options.screenshotPath) {
      try {
        result.screenshot = await saveScreenshot(rendered, options.screenshotPath);
      } catch {
        result.screenshotFailed = true;
      }
    }
    if (result.skipped) {
      result.skipped = { ...result.skipped };
      if (result.outcome === "success" && Object.keys(result.skipped).length)
        result.outcome = "partial";
    }
    controller.abort();
    await context.close().catch(() => {});
  }
}
