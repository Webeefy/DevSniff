export interface ServerHostingItem {
  id: string;
  name: string;
  source: string;
}

const poweredBy = [
  ["express", "Express", /^express$/i],
  ["php", "PHP", /^php(?:\/[\w.-]+)?$/i],
  ["aspnet", "ASP.NET", /^asp\.net$/i],
] as const;

const servers = [
  ["nginx", "nginx"],
  ["apache", "Apache"],
  ["microsoft-iis", "Microsoft IIS"],
  ["litespeed", "LiteSpeed"],
  ["caddy", "Caddy"],
  ["envoy", "Envoy"],
  ["cloudflare", "Cloudflare"],
  ["vercel", "Vercel"],
  ["netlify", "Netlify"],
] as const;

const hosting = [
  ["cloudflare", "Cloudflare", "CF-Ray"],
  ["vercel", "Vercel", "X-Vercel-Id"],
  ["netlify", "Netlify", "X-Nf-Request-Id"],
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

  const items = new Map<string, ServerHostingItem>();
  for (const [id, name, pattern] of poweredBy) {
    if (values.get("x-powered-by")?.some((value) => pattern.test(value))) {
      items.set(id, { id, name, source: "X-Powered-By" });
    }
  }
  for (const [id, name] of servers) {
    if (values.get("server")?.some((value) => value.toLowerCase().split(/[\s/]/, 1)[0] === id)) {
      items.set(id, { id, name, source: "Server" });
    }
  }
  for (const [id, name, source] of hosting) {
    if (values.has(source.toLowerCase())) items.set(id, { id, name, source });
  }
  if (values.has("x-amz-cf-id") && values.has("x-amz-cf-pop")) {
    items.set("cloudfront", {
      id: "cloudfront",
      name: "Amazon CloudFront",
      source: "X-Amz-Cf-Id, X-Amz-Cf-Pop",
    });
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
