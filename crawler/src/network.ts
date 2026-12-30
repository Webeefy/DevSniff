import { lookup } from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import ipaddr from "ipaddr.js";
import robotsParser from "robots-parser";
import type { BrowserContext, Route } from "playwright";

export const agent = "DevSniffBot";
export const userAgent = agent + "/0.1 (+https://github.com/Webeefy/DevSniff)";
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
    host.endsWith(".local") ||
    host === "localhost" ||
    (ipaddr.isValid(host) && !publicAddress(host))
  )
    throw new Restricted("Restricted URL");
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

// Pin the checked address for this request. Recheck each redirect before issuing another request.
export const readPublic: Reader = async (url, signal) => {
  const host = checkUrl(url);
  const { address, family } = await lookup(host);
  if (!publicAddress(address)) throw new Restricted("Restricted destination");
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
  return { status: response.statusCode ?? 502, headers, body: Buffer.concat(chunks) };
};

export async function restrictNetwork(context: BrowserContext, read: Reader, signal: AbortSignal) {
  const state = { denied: false, partial: false, redirect: "", restricted: false };
  const policies = new Map<string, Promise<ReturnType<typeof robotsParser>>>();
  async function policy(origin: string) {
    const url = new URL("/robots.txt", origin);
    const { status, body } = await read(url, signal);
    if (status === 404 || status === 410) return robotsParser(url.href, "");
    if (status !== 200) throw new Restricted("Policy unavailable");
    return robotsParser(url.href, body.toString());
  }
  // Serialize asset requests per origin to bound simultaneous connections.
  const pending = new Map<string, Promise<void>>();
  function enqueue(url: URL) {
    const task = (pending.get(url.origin) ?? Promise.resolve()).then(() => {
      signal.throwIfAborted();
      return read(url, signal);
    });
    pending.set(
      url.origin,
      task.then(
        () => {},
        () => {},
      ),
    );
    return task;
  }
  let count = 0;
  await context.routeWebSocket("**/*", (socket) => socket.close());
  async function handle(route: Route) {
    const request = route.request();
    const document = request.isNavigationRequest() && !request.frame().parentFrame();
    try {
      const url = new URL(request.url());
      checkUrl(url);
      if (++count > 150 || request.method() !== "GET") throw new Error("Request limit");
      if (!policies.has(url.origin)) policies.set(url.origin, policy(url.origin));
      const rules = await policies.get(url.origin);
      if (!rules?.isAllowed(url.href, agent) || rules.getCrawlDelay(agent)) {
        if (document) state.denied = true;
        throw new Error("Policy restriction");
      }
      const resource = await enqueue(url);
      // Playwright routes only the first request in a browser redirect chain.
      if (resource.status >= 300 && resource.status < 400 && resource.headers.location) {
        if (document) {
          const next = new URL(resource.headers.location, url);
          checkUrl(next);
          state.redirect = next.href;
        } else state.partial = true;
        await route.fulfill({ status: 200, contentType: "text/html", body: "" });
        return;
      }
      await route.fulfill(resource);
    } catch (error) {
      if (document && error instanceof Restricted) state.restricted = true;
      if (!document) state.partial = true;
      await route.abort().catch(() => {});
    }
  }
  await context.route("**/*", handle);
  return state;
}
