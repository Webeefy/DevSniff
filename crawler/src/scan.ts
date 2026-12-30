import { setTimeout as delay } from "node:timers/promises";
import type { Browser, Page } from "playwright";
import { detectPage } from "../../src/content/detectPage.ts";
import { detectSupplemental } from "../../src/content/detectSupplemental.ts";
import { detectAnalytics } from "../../src/content/detectAnalytics.ts";
import { readReactVersion } from "../../src/content/readReactVersion.ts";
import { readWordPressVersion } from "../../src/content/readWordPressVersion.ts";
import { detectServerHosting } from "../../src/serverHosting.ts";
import { readPublic, restrictNetwork, userAgent, type Reader } from "./network.ts";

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
  read: Reader = readPublic,
): Promise<Observation> {
  const context = await browser.newContext({
    serviceWorkers: "block",
    acceptDownloads: false,
    userAgent,
    // Fail closed if Chromium issues a request outside the intercepted routes.
    proxy: { server: "http://127.0.0.1:1" },
  });
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
    void context.close().catch(() => {});
  }, 25000);
  const result: Observation = { outcome: "network_error", findings: [] };
  try {
    const state = await restrictNetwork(context, read, controller.signal);
    const page = await context.newPage();
    context.on("page", (popup) => {
      if (popup !== page) void popup.close().catch(() => {});
    });
    let destination = origin;
    let response;
    for (let redirects = 0; redirects <= 5; redirects++) {
      state.redirect = "";
      response = await page
        .goto(destination, { waitUntil: "domcontentloaded", timeout: 15000 })
        .catch((error) => {
          if (state.restricted) result.outcome = "restricted";
          else if (state.denied) result.outcome = "policy";
          else if (error.name === "TimeoutError") result.outcome = "timeout";
          return null;
        });
      if (!state.redirect) break;
      response = null;
      destination = state.redirect;
    }
    if (!response) return result;
    const url = new URL(response.url());
    result.finalPage = url.origin + url.pathname;
    result.status = response.status();
    const headers = response.headers();
    const stop = (outcome: Observation["outcome"]): Observation => ({
      ...result,
      outcome,
      findings: [],
    });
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
    return { ...result, outcome: state.partial ? "partial" : "success", findings };
  } catch {
    if (controller.signal.aborted) result.outcome = "timeout";
    return result;
  } finally {
    clearTimeout(timer);
    controller.abort();
    await context.close().catch(() => {});
  }
}
