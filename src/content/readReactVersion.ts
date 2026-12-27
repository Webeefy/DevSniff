// Keep the fetch and parser inside the function Chrome serializes for injection.
export async function readReactVersion(pageUrl: string): Promise<string | null> {
  const pageAddress = () => location.href.split("#", 1)[0];
  if (pageAddress() !== pageUrl) return null;

  const scripts = Array.from(document.scripts, ({ src }) => src).filter(Boolean);
  const preloads = Array.from(
    document.querySelectorAll<HTMLLinkElement>('link[rel="modulepreload"][href]'),
    ({ href }) => href,
  );
  const scriptPreloads = Array.from(
    document.querySelectorAll<HTMLLinkElement>('link[rel="preload"][as="script"][href]'),
    ({ href }) => href,
  );
  const sameOrigin = (url: string) => url.startsWith(`${location.origin}/`);
  const framework = scripts.find(
    (url) =>
      sameOrigin(url) &&
      /\/_next\/static\/chunks\/framework-[\w-]+\.js$/.test(new URL(url).pathname),
  );
  const modulePreload = preloads.find(
    (url) => sameOrigin(url) && /\/react\.[\w-]+\.js$/.test(new URL(url).pathname),
  );
  const githubReact =
    location.origin === "https://github.com"
      ? [...scripts, ...preloads].find((url) =>
          /^https:\/\/github\.githubassets\.com\/assets\/react-[a-f\d]+\.js$/.test(url),
        )
      : undefined;

  const nextChunk = /\/_next\/static\/(?:immutable\/)?chunks\/([\w-]+)\.js$/;
  const observedScripts = performance
    .getEntriesByType("resource")
    .filter((entry) =>
      ["script", "link"].includes((entry as PerformanceResourceTiming).initiatorType),
    )
    .map(({ name }) => name);
  const nextAssets = [...new Set([...scripts, ...scriptPreloads, ...preloads, ...observedScripts])]
    .filter(sameOrigin)
    .filter((url) => nextChunk.test(new URL(url).pathname));
  const turbopack = nextAssets.some((url) =>
    nextChunk.exec(new URL(url).pathname)?.[1]?.startsWith("turbopack-"),
  );
  const candidates = [framework, modulePreload, githubReact].filter(
    (url): url is string => url !== undefined,
  );
  if (turbopack) {
    for (const url of nextAssets) {
      const chunk = nextChunk.exec(new URL(url).pathname)?.[1];
      if (!chunk?.startsWith("turbopack-") && !candidates.includes(url)) candidates.push(url);
      if (candidates.length >= 8) break;
    }
  }
  if (!candidates.length) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1500);
  const maxAssetBytes = 512 * 1024;
  let remainingBytes = 1024 * 1024;
  const versions = new Set<string>();
  const versionExport =
    /([\w$]+)\.version\s*=\s*(["'`])(\d+\.\d+\.\d+(?:-[\w.-]+)?(?:\+[\w.-]+)?)\2/g;
  const reactElement = /Symbol\.for\(\s*(["'`])react\.(?:transitional\.)?element\1\s*\)/;

  function collectVersions(body: string, moduleExports?: string) {
    for (const [, receiver, , version] of body.matchAll(versionExport)) {
      if (moduleExports !== undefined && receiver !== moduleExports) continue;
      if (!body.includes(`${receiver}.createElement=`) || !body.includes(`${receiver}.useState=`))
        continue;
      if (version.length <= 64) versions.add(version);
    }
  }

  async function readAsset(url: string): Promise<string | undefined> {
    try {
      const fromGitHubCdn = url === githubReact;
      const response = await fetch(url, {
        mode: fromGitHubCdn ? "cors" : "same-origin",
        credentials: fromGitHubCdn ? "omit" : "same-origin",
        redirect: "error",
        cache: "force-cache",
        signal: controller.signal,
      });
      if (!response.ok || !response.body) return;
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let source = "";
      let bytes = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) return source + decoder.decode();
        bytes += value.byteLength;
        remainingBytes -= value.byteLength;
        if (bytes > maxAssetBytes || remainingBytes < 0) {
          void reader.cancel().catch(() => {});
          return;
        }
        source += decoder.decode(value, { stream: true });
      }
    } catch {
      return undefined;
    }
  }

  try {
    for (const url of candidates) {
      if (controller.signal.aborted || remainingBytes <= 0 || pageAddress() !== pageUrl) break;
      const source = await readAsset(url);
      if (!source) continue;

      if (url === framework) {
        // Match the React package factory and use its own export, not React DOM's version.
        const reactModule =
          /[{,]\d+:function\([\w$]+,([\w$]+)(?:,[\w$]+)?\)\{\/\*\*\s*\*\s*@license React\s*\*\s*react\.production(?:\.min)?\.js\b[\s\S]*?\*\/([\s\S]*?)(?=\},\d+:|\}\}\])/g;
        for (const [, moduleExports, body] of source.matchAll(reactModule)) {
          collectVersions(body, moduleExports);
        }
      } else if (reactElement.test(source)) {
        collectVersions(source);
      }

      if (
        versions.size > 1 ||
        (versions.size === 1 && (url === framework || url === modulePreload || url === githubReact))
      )
        break;
    }
    return pageAddress() === pageUrl && versions.size === 1 ? [...versions][0] : null;
  } finally {
    clearTimeout(timeout);
    controller.abort();
  }
}
