// Keep the fetch and parser inside the function Chrome serializes for injection.
export async function readReactVersion(pageUrl: string): Promise<string | null> {
  if (location.href.split("#", 1)[0] !== pageUrl) return null;

  const frameworkScript = Array.from(document.scripts).find(({ src }) => {
    if (!src.startsWith(`${location.origin}/`)) return false;
    return /\/_next\/static\/chunks\/framework-[\w-]+\.js$/.test(new URL(src).pathname);
  });
  const url =
    frameworkScript?.src ??
    Array.from(
      document.querySelectorAll<HTMLLinkElement>('link[rel="modulepreload"][href]'),
      ({ href }) => href,
    ).find((href) => {
      if (!href.startsWith(`${location.origin}/`)) return false;
      return /\/react\.[\w-]+\.js$/.test(new URL(href).pathname);
    });
  if (!url) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1500);

  try {
    const response = await fetch(url, {
      mode: "same-origin",
      redirect: "error",
      cache: "force-cache",
      signal: controller.signal,
    });
    if (!response.ok || !response.body) return null;

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let source = "";
    let bytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 512 * 1024) return null;
      source += decoder.decode(value, { stream: true });
    }
    source += decoder.decode();
    if (location.href.split("#", 1)[0] !== pageUrl) return null;

    // Match the React package factory by its license banner and read its own export.
    // The same chunk can contain a different React DOM version.
    const versions = new Set<string>();
    const versionExport =
      /([\w$]+)\.version\s*=\s*(["'`])(\d+\.\d+\.\d+(?:-[\w.-]+)?(?:\+[\w.-]+)?)\2/g;

    function collectVersions(body: string, moduleExports?: string) {
      for (const [, receiver, , version] of body.matchAll(versionExport)) {
        if (moduleExports !== undefined && receiver !== moduleExports) continue;
        if (!body.includes(`${receiver}.createElement=`) || !body.includes(`${receiver}.useState=`))
          continue;
        if (version.length <= 64) versions.add(version);
      }
    }

    if (frameworkScript) {
      const reactModule =
        /[{,]\d+:function\([\w$]+,([\w$]+)(?:,[\w$]+)?\)\{\/\*\*\s*\*\s*@license React\s*\*\s*react\.production(?:\.min)?\.js\b[\s\S]*?\*\/([\s\S]*?)(?=\},\d+:|\}\}\])/g;
      for (const [, moduleExports, body] of source.matchAll(reactModule)) {
        collectVersions(body, moduleExports);
      }
    } else if (/Symbol\.for\(\s*(["'`])react\.(?:transitional\.)?element\1\s*\)/.test(source)) {
      collectVersions(source);
    }

    return versions.size === 1 ? [...versions][0] : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
    controller.abort();
  }
}
