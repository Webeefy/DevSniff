import { lookup } from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import { isIP } from "node:net";
import ipaddr from "ipaddr.js";
import robotsParser from "robots-parser";
import type { Page } from "playwright";

export const agent = "DevSniffBot";
export const userAgent = agent + "/0.1 (+https://github.com/Webeefy/DevSniff)";
class NetworkFailure extends Error {}
class Restricted extends Error {}
export function publicAddress(address: string) {
  return ipaddr.process(address).range() === "unicast";
}
export function checkUrl(url: URL) {
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.port ||
    url.username ||
    url.password ||
    /(^|\.)(local|localhost|internal|lan|home\.arpa)\.?$/.test(host) ||
    (ipaddr.isValid(host) && !publicAddress(host))
  )
    throw new Restricted("restricted_url");
  return host;
}

export function parseOrigins(file: string) {
  const origins = new Set<string>();
  for (const line of file.split(/\r?\n/)) {
    const value = line.trim();
    if (!value || value.startsWith("#")) continue;
    const url = new URL(value);
    checkUrl(url);
    if (url.href !== url.origin + "/") throw new Error("Use one bare HTTP(S) origin per line");
    origins.add(url.origin);
  }
  if (!origins.size) throw new Error("Empty input");
  return [...origins];
}

export type Resource = { status: number; headers: Record<string, string>; body: Buffer };
export type Reader = (url: URL, signal: AbortSignal) => Promise<Resource>;

export function allowResolved(url: URL, address: string, tunnelDns: boolean) {
  const host = checkUrl(url);
  if (publicAddress(address)) return true;
  // Some VPNs synthesize DNS answers in the benchmarking subnet.
  return (
    tunnelDns &&
    url.protocol === "https:" &&
    !isIP(host) &&
    /\.[a-z]{2,}$/.test(host) &&
    /^198\.(18|19)\./.test(address)
  );
}

export function publicReader(allowed: Map<string, string>, tunnelDns: boolean): Reader {
  return async (url, signal) => {
    const host = checkUrl(url);
    const { address, family } = await lookup(host);
    if (!allowResolved(url, address, tunnelDns)) throw new Restricted("restricted_address");
    const transport = url.protocol === "https:" ? https : http;
    const response = await new Promise<http.IncomingMessage>((resolve, reject) => {
      transport
        .get(
          url,
          {
            agent: false,
            signal,
            family,
            lookup: (_name, _opts, done) => done(null, address, family),
            headers: { "user-agent": userAgent, "accept-encoding": "identity" },
          },
          resolve,
        )
        .on("error", reject);
    });
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of response) {
      size += chunk.length;
      if (size > 5 * 1024 * 1024) throw new Error("Response too large");
      chunks.push(chunk);
    }
    const headers: Record<string, string> = {};
    for (const [key, value] of Object.entries(response.headers)) {
      if (
        typeof value === "string" &&
        ![
          "connection",
          "transfer-encoding",
          "content-length",
          "set-cookie",
          "content-encoding",
        ].includes(key)
      )
        headers[key] = value;
    }
    if (response.headers["content-encoding"] && response.headers["content-encoding"] !== "identity")
      throw new Error("Unsupported encoding");
    if (url.protocol === "https:") allowed.set(url.hostname + ":443", address);
    return { status: response.statusCode ?? 502, headers, body: Buffer.concat(chunks) };
  };
}

export async function restrictNetwork(page: Page, read: Reader, signal: AbortSignal) {
  const state = { denied: false, restricted: false, skipped: {} as Record<string, number> };
  const policies = new Map<string, Promise<ReturnType<typeof robotsParser>>>();
  async function policy(origin: string) {
    const url = new URL("/robots.txt", origin);
    const { status, body } = await read(url, signal).catch((error) => {
      if (error instanceof Restricted) throw error;
      const code =
        typeof error?.code === "string" && /^[A-Z_0-9]+$/.test(error.code) ? error.code : "error";
      throw new NetworkFailure("robots_" + code);
    });
    if (status === 404 || status === 410) return robotsParser(url.href, "");
    if (status !== 200) throw new Restricted("robots_http_" + status);
    return robotsParser(url.href, body.toString());
  }
  // Unlike a Playwright route, Fetch pauses each hop of a redirect.
  const session = await page.context().newCDPSession(page);
  const { frameTree } = await session.send("Page.getFrameTree");
  let requests = 0;
  let documents = 0;
  session.on("Fetch.requestPaused", async ({ requestId, request, resourceType, frameId }) => {
    const main = resourceType === "Document" && frameId === frameTree.frame.id;
    try {
      const url = new URL(request.url);
      checkUrl(url);
      if (++requests > 250 || (main && ++documents > 6)) throw new Restricted("request_limit");
      if (request.method !== "GET") throw new Restricted("method");
      if (!policies.has(url.origin)) policies.set(url.origin, policy(url.origin));
      const rules = await policies.get(url.origin);
      if (!rules?.isAllowed(url.href, agent) || rules.getCrawlDelay(agent)) {
        if (main) state.denied = true;
        throw new Restricted("robots_disallowed");
      }
      if (url.protocol === "https:") {
        await session.send("Fetch.continueRequest", { requestId });
      } else {
        const { status, headers, body } = await read(url, signal);
        await session.send("Fetch.fulfillRequest", {
          requestId,
          responseCode: status,
          responseHeaders: Object.entries(headers).map(([name, value]) => ({ name, value })),
          body: body.toString("base64"),
        });
      }
    } catch (error) {
      if (signal.aborted) return;
      if (main && !state.denied && error instanceof Restricted) state.restricted = true;
      const reason =
        error instanceof Restricted || error instanceof NetworkFailure
          ? error.message
          : "request_error";
      const key = resourceType + "." + reason;
      state.skipped[key] = (state.skipped[key] ?? 0) + 1;
      await session
        .send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" })
        .catch(() => {});
    }
  });
  await session.send("Fetch.enable", {
    patterns: [{ urlPattern: "http://*" }, { urlPattern: "https://*" }],
  });
  return state;
}
