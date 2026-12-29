import type { PageDetection, StackItem, SupplementalStack } from "@/types/types";

type PageFunction = (...args: never[]) => unknown;
type SupplementalWindow = Window & {
  __reactRouterVersion?: unknown;
  __VP_SITE_DATA__?: { lang?: unknown };
  __VP_HASH_MAP__?: unknown;
  mw?: { config?: { get?: unknown }; loader?: { using?: unknown } };
  jQuery?: unknown;
  $?: unknown;
  Shopify?: { shop?: unknown };
  woocommerce_params?: { wc_ajax_url?: unknown };
  wc?: { wcSettings?: { getSetting?: unknown } };
  elementorFrontend?: { init?: unknown; config?: { version?: unknown } };
  elementorFrontendConfig?: { version?: unknown };
  Static?: { SQUARESPACE_CONTEXT?: { website?: unknown } };
  Joomla?: { getOptions?: unknown };
  drupalSettings?: { path?: unknown };
  Drupal?: { attachBehaviors?: unknown; settings?: unknown };
  BX?: { ready?: unknown };
  bootstrap?: Record<string, PageFunction & { VERSION?: unknown; getInstance?: unknown }>;
  Alpine?: { start?: unknown; reactive?: unknown; version?: unknown };
  htmx?: { ajax?: unknown; process?: unknown; version?: unknown };
  gsap?: { to?: unknown; timeline?: unknown; version?: unknown };
  litElementVersions?: unknown;
  Polymer?: { Element?: unknown; dom?: unknown; version?: unknown };
  angular?: { module?: unknown; bootstrap?: unknown; version?: { full?: unknown } };
};

// Runtime helpers must stay inside the function passed to executeScript.
export function detectSupplemental(hasWordPress: boolean): PageDetection<SupplementalStack> {
  const url = window.location.href;
  const page = window as SupplementalWindow;
  const stack: SupplementalStack = {
    jquery: false,
    vitepress: false,
    mediawiki: false,
    reactrouter: false,
    gutenberg: false,
    wpInteractivity: false,
    shopify: false,
    woocommerce: false,
    elementor: false,
    wix: false,
    squarespace: false,
    tilda: false,
    webflow: false,
    joomla: false,
    drupal: false,
    bitrix: false,
    ghost: false,
    hubspot: false,
    emotion: false,
    bootstrap: false,
    alpine: false,
    htmx: false,
    gsap: false,
    litElement: false,
    polymer: false,
    angularjs: false,
    sveltekit: false,
  };

  function versioned(version: unknown): StackItem {
    if (
      typeof version === "string" &&
      version.length <= 64 &&
      /^\d+\.\d+\.\d+(?:-[\w.-]+)?(?:\+[\w.-]+)?$/.test(version)
    ) {
      return { version };
    }
    return true;
  }

  function readPageSignal(read: () => boolean): boolean {
    try {
      return read();
    } catch {
      return false;
    }
  }

  function httpAsset(source: string): URL | undefined {
    try {
      const asset = new URL(source, document.baseURI);
      if (asset.protocol === "http:" || asset.protocol === "https:") return asset;
    } catch {
      // Ignore invalid URLs.
    }
  }

  function detectSitePlatforms(generators: string[]): void {
    stack.mediawiki = readPageSignal(
      () =>
        typeof page.mw?.config?.get === "function" && typeof page.mw.loader?.using === "function",
    );
    stack.vitepress = readPageSignal(
      () =>
        typeof page.__VP_SITE_DATA__?.lang === "string" &&
        !!page.__VP_HASH_MAP__ &&
        typeof page.__VP_HASH_MAP__ === "object",
    );
    for (const generator of generators) {
      const wiki = /^MediaWiki(?:\s+(\d+(?:\.\d+){0,2}(?:-[\w.-]+)?))?$/i.exec(generator);
      if (wiki && typeof stack.mediawiki !== "object") stack.mediawiki = versioned(wiki[1]);
      const press = /^VitePress(?:\s+v?(\d+(?:\.\d+){0,2}(?:-[\w.-]+)?))?$/i.exec(generator);
      if (press && typeof stack.vitepress !== "object") stack.vitepress = versioned(press[1]);

      stack.hubspot ||= /^HubSpot$/i.test(generator);
      stack.wix ||= /^Wix(?:\.com)?(?: Website Builder)?$/i.test(generator);
      stack.squarespace ||= /^Squarespace$/i.test(generator);
      stack.tilda ||= /^Tilda(?: Publishing)?$/i.test(generator);

      const joomla =
        /^Joomla!?(?:\s+(\d+(?:\.\d+){0,2}(?:-[\w.-]+)?))?(?:\s+-\s+Open Source Content Management(?: System)?)?$/i.exec(
          generator,
        );
      if (joomla && typeof stack.joomla !== "object") stack.joomla = versioned(joomla[1]);

      const drupal =
        /^Drupal(?:\s+(\d+(?:\.\d+){0,2}(?:-[\w.-]+)?))?(?:\s+\(https?:\/\/(?:www\.)?drupal\.org\/?\))?$/i.exec(
          generator,
        );
      if (drupal && typeof stack.drupal !== "object") stack.drupal = versioned(drupal[1]);

      const ghost = /^Ghost(?:\s+(\d+(?:\.\d+){0,2}(?:-[\w.-]+)?))?$/i.exec(generator);
      if (ghost && typeof stack.ghost !== "object") {
        const version = ghost[1];
        stack.ghost =
          /^\d+\.\d+$/.test(version ?? "") && version.length <= 64
            ? { version }
            : versioned(version);
      }
    }

    const wixBootstrap =
      !stack.wix && !!document.querySelector('script#wix-viewer-model[type="application/json"]');
    const squarespaceContext =
      !stack.squarespace && readPageSignal(() => !!page.Static?.SQUARESPACE_CONTEXT?.website);
    const tildaPage =
      !stack.tilda &&
      !!document.querySelector(
        '#allrecords[data-tilda-project-id]:not([data-tilda-project-id=""])[data-tilda-page-id]:not([data-tilda-page-id=""])',
      );
    const webflowPage = document.documentElement.getAttribute("data-wf-page");
    const webflowSite = document.documentElement.getAttribute("data-wf-site");
    const joomlaOptions =
      !stack.joomla &&
      (!!document.querySelector('script.joomla-script-options[type="application/json"]') ||
        readPageSignal(() => typeof page.Joomla?.getOptions === "function"));
    const drupalRuntime =
      !stack.drupal && readPageSignal(() => typeof page.Drupal?.attachBehaviors === "function");
    const drupalSettings =
      !stack.drupal &&
      (!!document.querySelector(
        'script[data-drupal-selector="drupal-settings-json"][type="application/json"]',
      ) ||
        readPageSignal(() => !!(page.drupalSettings?.path || page.Drupal?.settings)));
    const bitrixRuntime = readPageSignal(() => typeof page.BX?.ready === "function");
    if (drupalRuntime && drupalSettings) stack.drupal = true;

    if (!(
      wixBootstrap ||
      squarespaceContext ||
      tildaPage ||
      (webflowPage && webflowSite) ||
      joomlaOptions ||
      (drupalSettings && !stack.drupal) ||
      bitrixRuntime
    ))
      return;

    for (const script of Array.from(document.querySelectorAll<HTMLScriptElement>("script[src]"))) {
      const asset = httpAsset(script.src);
      if (!asset) continue;
      const { hostname, pathname } = asset;

      if (
        wixBootstrap &&
        hostname === "static.parastorage.com" &&
        pathname.startsWith("/services/wix-thunderbolt/")
      ) {
        stack.wix = true;
      }
      if (
        squarespaceContext &&
        /^(?:assets|static\d*)\.squarespace\.com$/.test(hostname) &&
        /\/(?:universal|static)\/.*\.js$/.test(pathname)
      ) {
        stack.squarespace = true;
      }
      if (tildaPage && /\/tilda-(?:scripts-[\d.]+|blocks-page\d+)(?:\.min)?\.js$/.test(pathname)) {
        stack.tilda = true;
      }
      if (webflowPage && webflowSite) {
        const filename = pathname.slice(pathname.lastIndexOf("/") + 1);
        const runtime = filename.startsWith(webflowPage + ".")
          ? filename.slice(webflowPage.length + 1)
          : filename;
        if (/^webflow(?:[.-][\w.-]+)?\.js$/.test(runtime)) stack.webflow = true;
      }
      if (joomlaOptions && /\/media\/system\/js\/core(?:\.min)?\.js$/.test(pathname))
        stack.joomla = true;
      if (
        drupalSettings &&
        /\/(?:core\/)?misc\/(?:drupal|drupalSettingsLoader)\.js$/.test(pathname)
      )
        stack.drupal = true;
      if (bitrixRuntime && pathname.includes("/bitrix/js/")) stack.bitrix = true;
    }
  }

  function isJavaScript(script: HTMLScriptElement): boolean {
    return (
      !script.type ||
      script.type === "module" ||
      /^(?:application|text)\/javascript$/.test(script.type)
    );
  }

  function detectEmotion(): boolean {
    const styles = document.querySelectorAll<HTMLStyleElement>("style[data-emotion]");
    for (let i = 0; i < Math.min(styles.length, 16); i++) {
      const style = styles[i];
      const [key, ...ids] = (style.dataset.emotion ?? "").trim().split(/\s+/, 9);
      if (!/^[a-z][a-z-]{0,63}$/.test(key)) continue;

      // Server-rendered tags list serialized IDs. Client-side tags use data-s and CSSOM.
      if (ids.length) {
        const css = (style.textContent ?? "").slice(0, 32768);
        if (
          ids.some(
            (id) => /^[\w-]{1,128}$/.test(id) && new RegExp(`\\.${key}-${id}(?![\\w-])`).test(css),
          )
        )
          return true;
      } else if (style.hasAttribute("data-s")) {
        const rules = style.sheet?.cssRules;
        if (!rules) continue;
        const selector = new RegExp(`\\.${key}-[a-z0-9]+`);
        for (let j = 0; j < Math.min(rules.length, 8); j++) {
          const rule = rules[j];
          if (rule instanceof CSSStyleRule && selector.test(rule.selectorText)) return true;
        }
      }
    }
    return false;
  }

  function detectFrontendLibraries(): void {
    try {
      const router = page.__reactRouterVersion;
      if (typeof router === "string" && /^\d{1,2}(?:\.\d+\.\d+(?:-[\w.-]+)?)?$/.test(router)) {
        stack.reactrouter = versioned(router);
      }
    } catch {
      // Ignore inaccessible runtime markers.
    }

    stack.emotion = readPageSignal(detectEmotion);
    try {
      const jquery = typeof page.jQuery === "function" ? page.jQuery : page.$;
      const plugins =
        typeof jquery === "function"
          ? (jquery as { fn?: Record<string, { Constructor?: { VERSION?: unknown } }> }).fn
          : undefined;
      for (const component of [
        "Alert",
        "Button",
        "Carousel",
        "Collapse",
        "Dropdown",
        "Modal",
        "Offcanvas",
        "Popover",
        "ScrollSpy",
        "Tab",
        "Toast",
        "Tooltip",
      ]) {
        const constructor = page.bootstrap?.[component];
        const version = [
          constructor?.VERSION,
          plugins?.[component.toLowerCase()]?.Constructor?.VERSION,
        ]
          .map(versioned)
          .find((item) => typeof item === "object");
        if (typeof version === "object") {
          stack.bootstrap = version;
          break;
        }
        if (typeof constructor === "function" && typeof constructor.getInstance === "function") {
          stack.bootstrap = true;
        }
      }
    } catch {
      // A stylesheet may still identify Bootstrap.
    }

    try {
      const alpine = page.Alpine;
      if (typeof alpine?.start === "function" && typeof alpine.reactive === "function") {
        stack.alpine = versioned(alpine.version);
      }
    } catch {
      // Ignore inaccessible runtime globals.
    }
    try {
      const htmx = page.htmx;
      if (typeof htmx?.ajax === "function" && typeof htmx.process === "function") {
        stack.htmx = versioned(htmx.version);
      }
    } catch {
      // An official CDN script may still identify htmx.
    }
    try {
      const gsap = page.gsap;
      if (typeof gsap?.to === "function" && typeof gsap.timeline === "function") {
        stack.gsap = versioned(gsap.version);
      }
    } catch {
      // Ignore inaccessible runtime globals.
    }
    try {
      const versions = page.litElementVersions;
      if (Array.isArray(versions)) {
        const maxVersions = 32;
        const exactVersions = new Set(
          versions
            .slice(0, maxVersions)
            .map(versioned)
            .flatMap((item) => (typeof item === "object" ? [item.version] : [])),
        );
        if (exactVersions.size > 0) {
          stack.litElement =
            versions.length <= maxVersions && exactVersions.size === 1
              ? { version: [...exactVersions][0] }
              : true;
        }
      }
    } catch {
      // Ignore inaccessible runtime globals.
    }
    try {
      const polymer = page.Polymer;
      if (typeof polymer?.Element === "function" && typeof polymer.dom === "function") {
        stack.polymer = versioned(polymer.version);
      }
    } catch {
      // Ignore inaccessible runtime globals.
    }
    try {
      const angular = page.angular;
      if (typeof angular?.module === "function" && typeof angular.bootstrap === "function") {
        stack.angularjs = versioned(angular.version?.full);
      }
    } catch {
      // Ignore inaccessible runtime globals.
    }

    if (typeof stack.bootstrap !== "object") {
      for (const link of Array.from(
        document.querySelectorAll<HTMLLinkElement>('link[rel~="stylesheet"][href*="bootstrap"]'),
      )) {
        const asset = httpAsset(link.href);
        if (!asset) continue;

        const { hostname, pathname } = asset;
        const pattern =
          hostname === "cdn.jsdelivr.net"
            ? /^\/npm\/bootstrap(?:@([^/]+))?\/dist\/css\/bootstrap(?:\.rtl)?(?:\.min)?\.css$/
            : hostname === "unpkg.com"
              ? /^\/bootstrap(?:@([^/]+))?\/dist\/css\/bootstrap(?:\.rtl)?(?:\.min)?\.css$/
              : hostname === "cdnjs.cloudflare.com"
                ? /^\/ajax\/libs\/twitter-bootstrap\/([^/]+)\/css\/bootstrap(?:\.rtl)?(?:\.min)?\.css$/
                : /^(?:maxcdn|stackpath)\.bootstrapcdn\.com$/.test(hostname)
                  ? /^\/bootstrap\/([^/]+)\/css\/bootstrap(?:\.min)?\.css$/
                  : undefined;
        const match = pattern?.exec(pathname);
        if (match) stack.bootstrap = versioned(match[1]);
        if (typeof stack.bootstrap === "object") break;
      }
    }

    if (typeof stack.htmx !== "object") {
      for (const script of Array.from(
        document.querySelectorAll<HTMLScriptElement>('script[src*="htmx"]'),
      )) {
        const asset = httpAsset(script.src);
        if (!asset) continue;

        const { hostname, pathname } = asset;
        const pattern =
          hostname === "cdn.jsdelivr.net" || hostname === "unpkg.com"
            ? /^\/(?:npm\/)?htmx\.org(?:@([^/]+))?(?:\/dist\/htmx(?:\.esm)?(?:\.min)?\.js|\/?)$/
            : hostname === "cdnjs.cloudflare.com"
              ? /^\/ajax\/libs\/htmx\/([^/]+)\/htmx(?:\.min)?\.js$/
              : undefined;
        const match = pattern?.exec(pathname);
        if (match) stack.htmx = versioned(match[1]);
        if (typeof stack.htmx === "object") break;
      }
    }

    stack.sveltekit = Array.from(
      document.querySelectorAll<HTMLScriptElement>("script:not([src])"),
    ).some((script) => {
      if (!isJavaScript(script)) return false;
      const source = script.textContent ?? "";
      if (!/\b__sveltekit_[\w]+\s*=\s*\{/.test(source)) return false;

      // Split builds import both entries. A single-bundle build starts through its only entry.
      const startEntry =
        /\bimport\(\s*["'][^"'\s]+\/immutable\/(?:entry\/)?start[.-][\w-]+\.js["']\s*\)/.test(
          source,
        );
      const appEntry =
        /\bimport\(\s*["'][^"'\s]+\/immutable\/(?:entry\/)?app[.-][\w-]+\.js["']\s*\)/.test(source);
      return (
        (startEntry &&
          ((appEntry && /\bkit\.start\(/.test(source)) ||
            /\.then\(\s*\(app\)\s*=>\s*\{[\s\S]*?\bapp\.start\(/.test(source))) ||
        (appEntry && /\b__sveltekit_[\w]+\.app\.start\(/.test(source))
      );
    });
  }

  function detectStorefrontsAndPlugins(): void {
    let hasShopifyStore = false;
    try {
      const shop = page.Shopify?.shop;
      hasShopifyStore =
        typeof shop === "string" && /^[a-z\d][a-z\d-]*\.myshopify\.com$/i.test(shop);
      stack.shopify =
        hasShopifyStore && !!document.querySelector('.shopify-section[id^="shopify-section-"]');
    } catch {
      // The page can expose globals through inaccessible getters.
    }

    let hasElementorMarkup = false;
    if (hasWordPress) {
      stack.wpInteractivity = !!document.querySelector(
        'link[rel="modulepreload"][id="@wordpress/interactivity-js-modulepreload"][href], ' +
          'script[type="application/json"][id="wp-script-module-data-@wordpress/interactivity"]',
      );
      try {
        const ajaxUrl = page.woocommerce_params?.wc_ajax_url;
        stack.woocommerce =
          (typeof ajaxUrl === "string" && /[?&]wc-ajax=/.test(ajaxUrl)) ||
          typeof page.wc?.wcSettings?.getSetting === "function";
      } catch {
        // Plugin assets can still identify WooCommerce.
      }

      try {
        const frontend = page.elementorFrontend;
        if (typeof frontend?.init === "function") {
          stack.elementor = true;
          stack.elementor = versioned(
            frontend.config?.version ?? page.elementorFrontendConfig?.version,
          );
        }
      } catch {
        // Keep the runtime match if its version is inaccessible.
      }
      hasElementorMarkup =
        !stack.elementor &&
        !!document.querySelector(
          "[data-elementor-type][data-elementor-id], .elementor-element[data-element_type][data-id]",
        );
    }

    if (!hasWordPress && (!hasShopifyStore || stack.shopify)) return;

    const gutenbergVersions = new Set<string>();
    const assets = document.querySelectorAll(
      'script:is([src*="/cdn/shop/"], [src*="cdn.shopify.com/"], [src*="wp-content/plugins/"]), ' +
        'link[rel~="stylesheet"]:is([href*="/cdn/shop/"], [href*="cdn.shopify.com/"], [href*="wp-content/plugins/"])',
    );
    for (const element of Array.from(assets)) {
      const source = element.getAttribute("src") ?? element.getAttribute("href") ?? "";
      const asset = httpAsset(source);
      if (!asset) continue;

      const path = asset.pathname;
      if (hasShopifyStore && !stack.shopify) {
        stack.shopify =
          (asset.origin === window.location.origin && path.startsWith("/cdn/shop/")) ||
          (asset.hostname === "cdn.shopify.com" &&
            /^\/s\/files\/(?:\d+\/)+t\/\d+\/assets\//.test(path));
      }
      if (!hasWordPress) continue;

      if (path.includes("/wp-content/plugins/gutenberg/build/")) {
        stack.gutenberg = true;
        const version = versioned(asset.searchParams.get("ver"));
        if (typeof version === "object") gutenbergVersions.add(version.version);
      }
      if (path.includes("/wp-content/plugins/woocommerce/")) {
        stack.woocommerce ||= true;
        // WooCommerce registers its main frontend script using the plugin version.
        if (
          typeof stack.woocommerce !== "object" &&
          /\/woocommerce\/assets\/js\/frontend\/woocommerce(?:\.min)?\.js$/.test(path)
        ) {
          stack.woocommerce = versioned(asset.searchParams.get("ver"));
        }
      }
      if (
        hasElementorMarkup &&
        !stack.elementor &&
        /\/wp-content\/plugins\/elementor(?:-pro)?\//.test(path)
      ) {
        stack.elementor = true;
      }
    }
    if (gutenbergVersions.size === 1) stack.gutenberg = { version: [...gutenbergVersions][0] };
  }

  const generators = Array.from(
    document.querySelectorAll<HTMLMetaElement>('meta[name="generator" i]'),
    (generator) => generator.content.trim(),
  );
  detectSitePlatforms(generators);
  detectStorefrontsAndPlugins();
  detectFrontendLibraries();

  for (const global of ["jQuery", "$"] as const) {
    try {
      const jquery = page[global];
      if (typeof jquery !== "function") continue;

      const version = versioned((jquery as { fn?: { jquery?: unknown } }).fn?.jquery);
      if (typeof version === "object") {
        stack.jquery = version;
        break;
      }
    } catch {
      // Try the other alias if this one is inaccessible.
    }
  }

  return { url, stack };
}
