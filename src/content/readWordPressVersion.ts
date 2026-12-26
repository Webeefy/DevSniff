// Chrome serializes this function for injection into the page's isolated world.
export async function readWordPressVersion(pageUrl: string): Promise<string | null> {
  if (location.href.split("#", 1)[0] !== pageUrl) return null;

  let feedUrl = Array.from(
    document.querySelectorAll<HTMLLinkElement>(
      'head link[rel~="alternate"][type="application/rss+xml" i][href]',
    ),
  ).find(({ href }) => href.startsWith(`${location.origin}/`))?.href;

  if (!feedUrl) {
    // Some themes advertise the feed only on the homepage. Locate the
    // WordPress installation from its theme assets before trying its feed.
    const themeAssets = document.querySelectorAll<HTMLScriptElement | HTMLLinkElement>(
      'script[src*="wp-content/themes/"], link[rel~="stylesheet"][href*="wp-content/themes/"]',
    );
    const feeds = new Set<string>();
    for (const asset of Array.from(themeAssets)) {
      const href = "src" in asset ? asset.src : asset.href;
      if (!href.startsWith(`${location.origin}/`)) continue;
      const path = new URL(href).pathname;
      const themePath = path.indexOf("/wp-content/themes/");
      if (themePath !== -1) feeds.add(`${location.origin}${path.slice(0, themePath)}/feed/`);
    }
    if (feeds.size === 1) [feedUrl] = feeds;
  }
  if (!feedUrl) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1500);
  const limit = 64 * 1024;

  try {
    const response = await fetch(feedUrl, {
      mode: "same-origin",
      credentials: "omit",
      signal: controller.signal,
    });
    if (!response.ok || !response.body || new URL(response.url).origin !== location.origin)
      return null;

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let header = "";
    let remaining = limit;

    while (remaining > 0) {
      const { done, value } = await reader.read();
      if (done) return null;
      const chunk = value.subarray(0, remaining);
      remaining -= chunk.byteLength;
      header += decoder.decode(chunk, { stream: true });

      // Only the channel metadata is needed. Stop before downloading the posts.
      const boundary = /<\/generator\s*>|<item\b/.exec(header);
      if (!boundary) continue;
      if (!boundary[0].startsWith("</generator") || location.href.split("#", 1)[0] !== pageUrl)
        return null;

      const xml = new DOMParser().parseFromString(
        header.slice(0, boundary.index + boundary[0].length) + "</channel></rss>",
        "application/xml",
      );
      const generator = xml.querySelector("rss > channel > generator")?.textContent?.trim();
      if (!generator) return null;

      const source = new URL(generator);
      if (
        !/^https?:$/.test(source.protocol) ||
        source.hostname !== "wordpress.org" ||
        source.pathname !== "/"
      )
        return null;
      const version = source.searchParams.get("v");
      return version && version.length <= 64 && /^\d+\.\d+(?:\.\d+)?(?:-[\w.-]+)?$/.test(version)
        ? version
        : null;
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
    controller.abort();
  }
}
