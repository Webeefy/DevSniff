import { serverTechnologies, type ServerTechnology } from "../shared/serverTechnologies.ts";

export interface ServerHostingItem {
  id: ServerTechnology;
  name: string;
  source: string;
}

const poweredBy = [
  ["express", /^express$/i],
  ["php", /^php(?:\/[\w.-]+)?$/i],
  ["aspnet", /^asp\.net$/i],
] as const;

const servers = [
  "nginx",
  "apache",
  "microsoft-iis",
  "litespeed",
  "caddy",
  "envoy",
  "cloudflare",
  "vercel",
  "netlify",
] as const;

const hosting = [
  ["cloudflare", "CF-Ray"],
  ["vercel", "X-Vercel-Id"],
  ["netlify", "X-Nf-Request-Id"],
] as const;

export function detectServerHosting(headers: chrome.webRequest.HttpHeader[]): ServerHostingItem[] {
  const values = new Map<string, string[]>();
  for (const { name, value } of headers) {
    if (!value?.trim()) continue;
    const key = name.toLowerCase();
    const previous = values.get(key) ?? [];
    previous.push(value.trim());
    values.set(key, previous);
  }

  const items = new Map<ServerTechnology, ServerHostingItem>();
  function add(id: ServerTechnology, source: string) {
    items.set(id, { id, name: serverTechnologies[id].name, source });
  }
  for (const [id, pattern] of poweredBy) {
    if (values.get("x-powered-by")?.some((value) => pattern.test(value))) {
      add(id, "X-Powered-By");
    }
  }
  for (const id of servers) {
    if (values.get("server")?.some((value) => value.toLowerCase().split(/[\s/]/, 1)[0] === id)) {
      add(id, "Server");
    }
  }
  for (const [id, source] of hosting) {
    if (values.has(source.toLowerCase())) add(id, source);
  }
  if (values.has("x-amz-cf-id") && values.has("x-amz-cf-pop")) {
    add("cloudfront", "X-Amz-Cf-Id, X-Amz-Cf-Pop");
  }
  return [...items.values()];
}

export const serverHostingKey = (tabId: number) => `serverHosting:${tabId}`;

export interface ServerHosting {
  items: ServerHostingItem[];
  ip?: string;
}

export interface CachedServerHosting extends ServerHosting {
  documentId: string;
}

export async function getCachedServerHosting(
  tabId: number,
  documentId: string,
): Promise<CachedServerHosting | undefined> {
  const key = serverHostingKey(tabId);
  const entries = await chrome.storage.session.get<Record<string, CachedServerHosting>>(key);
  const entry = entries[key];
  return entry?.documentId === documentId ? entry : undefined;
}
