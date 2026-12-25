import { pageSignatures } from "../../src/pageSignatures";
import { detectServerHosting } from "../../src/serverHosting";
import type { CheckResult, TechnologyMatch } from "../../site/check/types";

const maxUrlLength = 2048;
const maxHtmlBytes = 512 * 1024;
const requestTimeoutMs = 7000;
const maxRedirects = 4;
const rateCounts = new Map<string, number>();
let rateWindow = 0;

class CheckError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

interface HtmlElement {
  getAttribute(name: string): string | null;
}

declare class HTMLRewriter {
  on(selector: string, handler: {
    element(element: HtmlElement): void;
    text?(chunk: { text: string; lastInTextNode: boolean }): void;
  }): this;
  transform(response: Response): Response;
}

function publicUrl(input: string): URL {
  let url: URL | undefined;
  try {
    url = new URL(input);
    if (url.hostname.endsWith(".")) url.hostname = url.hostname.slice(0, -1);
  } catch {
    // Invalid URLs receive the same input error as unsupported destinations.
  }
  if (!url || url.href.length > maxUrlLength || !/^https?:$/.test(url.protocol) ||
    url.username || url.password || url.port ||
    !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(url.hostname) ||
    /\.(?:localhost|local|internal|test|invalid|example|onion|lan|home|alt)$/i.test(url.hostname)) {
    throw new CheckError(400, "Enter a public HTTP or HTTPS website URL on its standard port.");
  }
  url.hash = "";
  return url;
}

function takeRequestSlot(key: string, limit: number): void {
  // Best-effort backpressure within an isolate. The Workers Free request quota also applies.
  const window = Math.floor(Date.now() / 60_000);
  if (window !== rateWindow) {
    rateCounts.clear();
    rateWindow = window;
  }

  const count = rateCounts.get(key) ?? 0;
  if (count >= limit || (count === 0 && rateCounts.size >= 1000)) {
    throw new CheckError(429, "Too many checks. Try again in a minute.");
  }
  rateCounts.set(key, count + 1);
}

async function downloadPage(url: URL, signal: AbortSignal): Promise<{ response: Response; url: URL }> {
  for (let hop = 0; hop <= maxRedirects; hop++) {
    takeRequestSlot(`site:${url.hostname}`, 30);
    // Cloudflare enforces public destination IPs at fetch time, including after DNS resolution.
    const response = await fetch(url, {
      redirect: "manual",
      signal,
      cache: "no-store",
      headers: { Accept: "text/html", "User-Agent": "DevSniff Website Checker/1.0" },
    });

    if (response.headers.get("cf-mitigated") === "challenge" ||
      [401, 403, 429, 451].includes(response.status)) {
      void response.body?.cancel();
      throw new CheckError(422, "The website did not allow this check. Try opening the page in your browser and using the extension.");
    }

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      void response.body?.cancel();
      const location = response.headers.get("location");
      if (!location || hop === maxRedirects) break;
      try {
        url = publicUrl(new URL(location, url).href);
      } catch {
        throw new CheckError(422, "The website redirected to an unsupported address.");
      }
      continue;
    }

    if (!response.ok) {
      void response.body?.cancel();
      throw new CheckError(502, `The website returned HTTP ${response.status}.`);
    }

    if (!response.body || !/^text\/html(?:\s*;|$)/i.test(response.headers.get("content-type") ?? "")) {
      void response.body?.cancel();
      throw new CheckError(422, "The URL did not return an HTML page.");
    }
    return { response, url };
  }
  throw new CheckError(422, "The website did not return a page after redirects.");
}

function limitBody(maxBytes: number, status: number, message: string) {
  let bytes = 0;
  let error: CheckError | undefined;
  const stream = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      bytes += chunk.byteLength;
      if (bytes > maxBytes) {
        error = new CheckError(status, message);
        controller.error(error);
      } else {
        controller.enqueue(chunk);
      }
    },
  });
  return { stream, get error() { return error; } };
}

async function detectHtml(response: Response, url: URL, signal: AbortSignal): Promise<TechnologyMatch[]> {
  const matches = new Map<string, TechnologyMatch>();
  const add = (id: string, name: string, source: string, candidate?: string, pattern = pageSignatures.version) => {
    const version = candidate && candidate.length <= 64 && new RegExp(pattern).test(candidate) ? candidate : undefined;
    const previous = matches.get(id);
    if (!previous || (!previous.version && version)) matches.set(id, { id, name, source, version });
  };
  const names = {
    astro: "Astro", wordpress: "WordPress", wix: "Wix", squarespace: "Squarespace",
    tilda: "Tilda", joomla: "Joomla", drupal: "Drupal", ghost: "Ghost",
  };
  const generators = Object.entries(pageSignatures.generator).map(([id, source]) => ({
    id: id as keyof typeof names,
    pattern: new RegExp(source, "i"),
  }));
  let base = url;
  let hasBase = false;
  const assets: Array<{ kind: "bootstrap" | "htmx"; value: string }> = [];

  const vitePressHashMap = new RegExp(pageSignatures.vitePressHashMap);
  const vitePressSiteData = new RegExp(pageSignatures.vitePressSiteData);
  const javaScriptMime = new RegExp(pageSignatures.javaScriptMime);
  let inlineSource: string | undefined;

  const rewriter = new HTMLRewriter()
    .on(pageSignatures.inlineJavaScript, {
      element(element) {
        const type = element.getAttribute("type");
        inlineSource = !matches.has("vue") && (!type || javaScriptMime.test(type)) ? "" : undefined;
      },
      text(chunk) {
        if (inlineSource === undefined) return;
        inlineSource += chunk.text;
        if (!chunk.lastInTextNode) return;

        if (vitePressHashMap.test(inlineSource) && vitePressSiteData.test(inlineSource)) {
          add("vue", "Vue", "VitePress bootstrap");
        }
        inlineSource = undefined;
      },
    })
    .on(pageSignatures.next, { element: () => add("next", "Next.js", "Next.js data script") })
    .on(pageSignatures.nuxtData, { element: () => add("nuxt", "Nuxt", "Nuxt data script") })
    .on(pageSignatures.nuxtLegacy, { element: () => add("nuxt", "Nuxt", "Nuxt data script") })
    .on(pageSignatures.astro, { element: () => add("astro", "Astro", "Astro island markup") })
    .on(pageSignatures.angular, {
      element(element) {
        const version = element.getAttribute("ng-version") ?? undefined;
        add("angular", "Angular", "ng-version attribute",
          version === pageSignatures.angularPlaceholder ? undefined : version);
      },
    })
    .on("meta[name]", {
      element(element) {
        if (element.getAttribute("name")?.toLowerCase() !== "generator") return;
        const value = element.getAttribute("content")?.trim() ?? "";
        if (value.length > 256) return;
        for (const { id, pattern } of generators) {
          const match = pattern.exec(value);
          if (!match) continue;
          const versionPattern = id === "wordpress" ? pageSignatures.wordpressVersion :
            id === "ghost" && /^\d+\.\d+$/.test(match[1] ?? "") ? /^\d+\.\d+$/.source : pageSignatures.version;
          add(id, names[id], "Generator metadata", match[1], versionPattern);
        }
      },
    })
    .on("base[href]", {
      element(element) {
        if (hasBase) return;
        hasBase = true;
        try {
          const resolved = new URL(element.getAttribute("href") ?? "", url);
          if (/^https?:$/.test(resolved.protocol)) base = resolved;
        } catch {
          // Use the final page URL for invalid base URLs.
        }
      },
    })
    .on('link[rel~="stylesheet"][href*="bootstrap"]', {
      element: (element) => { assets.push({ kind: "bootstrap", value: element.getAttribute("href") ?? "" }); },
    })
    .on('script[src*="htmx"]', {
      element: (element) => { assets.push({ kind: "htmx", value: element.getAttribute("src") ?? "" }); },
    });

  const message = "The HTML page is too large to check.";
  const limit = limitBody(maxHtmlBytes, 413, message);
  const limited = response.body!.pipeThrough(limit.stream, { signal });
  const html = rewriter.transform(new Response(limited, {
    headers: { "content-type": response.headers.get("content-type")! },
  }));
  try {
    await html.body!.pipeTo(new WritableStream(), { signal });
  } catch (error) {
    // HTMLRewriter can wrap the upstream stream error.
    throw limit.error ?? error;
  }

  for (const { kind, value } of assets) {
    const rules = pageSignatures[kind] as Record<string, string>;
    try {
      const asset = new URL(value, base);
      if (!/^https?:$/.test(asset.protocol) || !Object.hasOwn(rules, asset.hostname)) continue;
      const match = new RegExp(rules[asset.hostname]).exec(asset.pathname);
      if (match) add(kind, kind === "bootstrap" ? "Bootstrap" : "htmx",
        kind === "bootstrap" ? "Stylesheet URL" : "Script URL", match[1]);
    } catch {
      // Ignore invalid asset URLs.
    }
  }

  const headers: Array<{ name: string; value: string }> = [];
  response.headers.forEach((value, name) => headers.push({ name, value }));
  return [...matches.values(), ...detectServerHosting(headers)];
}

function json(result: CheckResult, status = 200): Response {
  return Response.json(result, {
    status,
    headers: { "Cache-Control": "no-store", ...(status === 405 ? { Allow: "POST" } : {}) },
  });
}

export async function onRequest({ request }: { request: Request }): Promise<Response> {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return json({ error: "Origin is not allowed." }, 403);
  if (request.method !== "POST") return json({ error: "Use POST to check a URL." }, 405);
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") ?? "") || !request.body) {
    return json({ error: "Send a JSON request with a website URL." }, 415);
  }

  const signal = AbortSignal.timeout(requestTimeoutMs);
  try {
    takeRequestSlot(`client:${request.headers.get("cf-connecting-ip") ?? "local"}`, 15);
    const limit = limitBody(8192, 413, "The request is too large.");
    const body = request.body.pipeThrough(limit.stream, { signal });
    const data: unknown = await new Response(body).json().catch((error: unknown) => {
      throw limit.error ?? error;
    });
    if (!data || typeof data !== "object" || !("url" in data) || typeof data.url !== "string" ||
      data.url.length > maxUrlLength) {
      throw new CheckError(400, "Enter a public website URL.");
    }

    const { response, url } = await downloadPage(publicUrl(data.url), signal);
    const technologies = await detectHtml(response, url, signal);
    return json({ url: url.href, technologies });
  } catch (error) {
    if (error instanceof CheckError) return json({ error: error.message }, error.status);
    if (signal.aborted) return json({ error: "The check timed out." }, 504);
    if (error instanceof SyntaxError) return json({ error: "Send a valid JSON request." }, 400);
    return json({ error: "Could not read the website. It may be unreachable from our server." }, 502);
  }
}
