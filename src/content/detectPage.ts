import type { DevStack, StackItem } from "@/types/types";

interface VueApp {
  _container?: Element;
  version?: unknown;
  $nuxt?: NuxtApp;
}

interface Vue2Instance {
  $el?: Element;
  $options?: { _base?: { version?: unknown }; nuxt?: unknown };
  constructor?: { version?: unknown };
}

interface NuxtApp {
  vueApp?: VueApp;
  versions?: { nuxt?: unknown };
}

type AppElement = Element & {
  __vue_app__?: VueApp;
  __vue__?: Vue2Instance;
};

type PageFunction = (...args: never[]) => unknown;

type PageWindow = Window & {
  React?: { version?: unknown };
  next?: { version?: unknown; appDir?: boolean };
  __next_f?: unknown;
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
  google_tag_manager?: Record<string, unknown>;
  gtag?: unknown;
  dataLayer?: unknown;
  ym?: PageFunction & { a?: unknown };
  fbq?: PageFunction & { queue?: unknown };
};

interface ReactFiber {
  stateNode?: Node | { containerInfo?: Node };
}

export interface PageDetection {
  url: string;
  stack: DevStack;
}

// Chrome serializes the function for injection, so its runtime helpers must be local.
export function detectPage(toolbarOnly = false): PageDetection {
  const url = window.location.href;
  const page = window as PageWindow;
  const stack: DevStack = {
    vue: false,
    nuxt: false,
    react: false,
    next: false,
    angular: false,
    astro: false,
    jquery: false,
    wordpress: false,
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
    bootstrap: false,
    alpine: false,
    htmx: false,
    gsap: false,
    litElement: false,
    polymer: false,
    angularjs: false,
    sveltekit: false,
    gtm: false,
    ga4: false,
    metrica: false,
    metaPixel: false,
    clarity: false,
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
    for (const generator of generators) {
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

  function detectFrontendLibraries(): void {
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

  function detectAnalytics(): void {
    const googleHosts = /^(?:www\.)?googletagmanager\.com$/;
    const gaHosts = /^(?:(?:www|region\d+)\.)?google-analytics\.com$/;
    const containerId = /^GTM-[A-Z\d]+$/;
    const measurementId = /^G-[A-Z\d]+$/;
    const isMeasurementId = (value: unknown): boolean =>
      typeof value === "string" && measurementId.test(value);

    try {
      const tags = Object.keys(page.google_tag_manager ?? {});
      stack.gtm = tags.some((id) => containerId.test(id));
      stack.ga4 = tags.some(isMeasurementId);

      const dataLayer = page.dataLayer;
      if (!stack.ga4 && typeof page.gtag === "function" && Array.isArray(dataLayer)) {
        stack.ga4 = dataLayer.some((entry) => entry?.[0] === "config" && isMeasurementId(entry[1]));
      }
    } catch {
      // Tag URLs can still identify Google products.
    }

    const scripts = Array.from(document.querySelectorAll<HTMLScriptElement>("script[src]"))
      .filter(isJavaScript)
      .map((script) => script.src);
    const resources = performance.getEntriesByType("resource").map((resource) => resource.name);
    let hasMetaScript = false;
    for (const source of new Set([...scripts, ...resources])) {
      if (!/(?:googletagmanager|google-analytics|yandex|facebook|clarity)\./i.test(source))
        continue;
      const asset = httpAsset(source);
      if (!asset) continue;

      const { hostname, pathname, searchParams } = asset;
      if (googleHosts.test(hostname) && /^\/(?:gtm\.js|gtag\/(?:js|destination))$/.test(pathname)) {
        const id = searchParams.get("id") ?? "";
        stack.gtm ||= pathname === "/gtm.js" && containerId.test(id);
        stack.ga4 ||= isMeasurementId(id);
      }
      if (gaHosts.test(hostname) && pathname === "/g/collect") {
        stack.ga4 ||= isMeasurementId(searchParams.get("tid"));
      }
      if (/^mc\.yandex\.(?:ru|com)$/.test(hostname)) {
        stack.metrica ||= /^\/(?:metrika\/(?:tag(?:_[\w-]+)?|watch)\.js|watch\/\d+)$/.test(
          pathname,
        );
      }
      if (hostname === "connect.facebook.net") {
        hasMetaScript ||= /\/fbevents\.js$/.test(pathname);
        stack.metaPixel ||= /^\/signals\/config\/\d+$/.test(pathname);
      }
      if (/^(?:www\.)?facebook\.com$/.test(hostname) && /^\/tr\/?$/.test(pathname)) {
        stack.metaPixel ||= /^\d+$/.test(searchParams.get("id") ?? "");
      }
      if (/^(?:www\.)?clarity\.ms$/.test(hostname) && /^\/tag\/[a-z\d]+\/?$/i.test(pathname)) {
        stack.clarity = true;
      }
    }

    if (!stack.metrica) {
      stack.metrica = readPageSignal(() => {
        const metrica = page.ym;
        const queue = metrica?.a;
        return (
          typeof metrica === "function" &&
          Array.isArray(queue) &&
          queue.some((entry) => /^\d+$/.test(String(entry?.[0])) && entry?.[1] === "init")
        );
      });
    }
    const hasMetaRuntime = !stack.metaPixel && readPageSignal(() => typeof page.fbq === "function");
    if (hasMetaRuntime) {
      stack.metaPixel = readPageSignal(() => {
        const queue = page.fbq?.queue;
        return (
          Array.isArray(queue) &&
          queue.some((entry) => entry?.[0] === "init" && /^\d+$/.test(String(entry[1])))
        );
      });
    }
    const hasMetaLoader = hasMetaRuntime || hasMetaScript;
    if (stack.clarity && (stack.metaPixel || !hasMetaLoader)) return;

    for (const script of Array.from(
      document.querySelectorAll<HTMLScriptElement>("script:not([src])"),
    )) {
      if (!isJavaScript(script)) continue;
      const source = script.textContent ?? "";
      if (hasMetaLoader && !stack.metaPixel) {
        stack.metaPixel = /\bfbq\s*\(\s*["']init["']\s*,\s*(?:["']\d+["']|\d+)\s*[,)]/.test(source);
      }
      if (!stack.clarity) {
        // The installed bootstrap can expose its project before the tag request is visible.
        stack.clarity =
          /https:\/\/(?:www\.)?clarity\.ms\/tag\//.test(source) &&
          /\(\s*window\s*,\s*document\s*,\s*["']clarity["']\s*,\s*["']script["']\s*,\s*["'][a-z\d]+["']/i.test(
            source,
          );
      }
      if (stack.clarity && (stack.metaPixel || !hasMetaLoader)) break;
    }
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
    if (stack.wordpress) {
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

    if (!stack.wordpress && (!hasShopifyStore || stack.shopify)) return;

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
      if (!stack.wordpress) continue;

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
  }

  function hasReactFiber(node: Node): boolean {
    try {
      return Object.keys(node).some((key) => {
        const isContainer = key.startsWith("__reactContainer$");
        if (
          !isContainer &&
          !key.startsWith("__reactFiber$") &&
          !key.startsWith("__reactInternalInstance$")
        )
          return false;

        const fiber = Object.getOwnPropertyDescriptor(node, key)?.value as ReactFiber | undefined;
        const stateNode = fiber?.stateNode;
        return isContainer
          ? !!stateNode &&
              typeof stateNode === "object" &&
              "containerInfo" in stateNode &&
              stateNode.containerInfo === node
          : stateNode === node;
      });
    } catch {
      return false;
    }
  }

  stack.next = !!document.querySelector('script#__NEXT_DATA__[type="application/json"]');
  try {
    stack.next ||= Array.isArray(page.__next_f);
  } catch {
    // Keep the HTML signal if the runtime global is inaccessible.
  }
  if (!toolbarOnly || !stack.next) {
    try {
      const next = page.next;
      const nextVersion = versioned(next?.version);
      if (stack.next || (next?.appDir === true && typeof nextVersion === "object")) {
        stack.next = nextVersion;
      }
    } catch {
      // Keep Next.js detection without a version.
    }
  }

  if (toolbarOnly) {
    stack.angular = !!document.querySelector("[ng-version]");
  } else {
    for (const host of Array.from(document.querySelectorAll("[ng-version]"))) {
      const version = host.getAttribute("ng-version");
      stack.angular = version === "0.0.0-PLACEHOLDER" ? true : versioned(version);
      if (typeof stack.angular === "object") break;
    }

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
  }

  let mountedReact = !(toolbarOnly && stack.next) && hasReactFiber(document);
  const elements = document.getElementsByTagName("*");
  for (let index = 0; index < elements.length; index++) {
    const element = elements[index] as AppElement;
    let vueApp: VueApp | undefined;
    let vue2: Vue2Instance | undefined;

    if (!(toolbarOnly && stack.next)) mountedReact ||= hasReactFiber(element);

    if (!stack.angular && "__ngContext__" in element) {
      const context: unknown = Object.getOwnPropertyDescriptor(element, "__ngContext__")?.value;
      stack.angular =
        (typeof context === "number" && Number.isInteger(context) && context >= 0) ||
        (Array.isArray(context) && context.length > 0);
    }

    try {
      vueApp = element.__vue_app__;
      vue2 = element.__vue__;

      if (typeof stack.vue !== "object") {
        if (vueApp?._container === element) {
          stack.vue = true;
          if (!toolbarOnly) stack.vue = versioned(vueApp.version);
        } else if (vue2?.$el === element && vue2.$options) {
          stack.vue = true;
          if (!toolbarOnly)
            stack.vue = versioned(vue2.$options._base?.version ?? vue2.constructor?.version);
        }
      }
    } catch {
      // An inaccessible property should not prevent detection elsewhere.
    }

    try {
      if (typeof stack.nuxt !== "object") {
        const nuxtApp = vueApp?.$nuxt;
        if (nuxtApp && nuxtApp.vueApp === vueApp) {
          stack.nuxt = true;
          stack.vue ||= true;
          if (!toolbarOnly) stack.nuxt = versioned(nuxtApp.versions?.nuxt);
        } else if (vue2?.$el === element && vue2.$options?.nuxt) {
          stack.nuxt = true;
        }
      }
    } catch {
      // Keep the Vue result and any Nuxt signal found before the version lookup.
    }

    if (toolbarOnly && stack.angular) break;
    if (
      mountedReact &&
      stack.angular &&
      typeof stack.vue === "object" &&
      typeof stack.nuxt === "object"
    )
      break;
  }

  if (
    !toolbarOnly &&
    !stack.nuxt &&
    document.querySelector("script[data-nuxt-data], script#__NUXT_DATA__")
  ) {
    stack.nuxt = true;
  }

  if (mountedReact || stack.next) stack.react = true;
  if (!toolbarOnly && mountedReact) {
    try {
      stack.react = versioned(page.React?.version);
    } catch {
      // Keep React detection without a version.
    }
  }

  if (!toolbarOnly || !(stack.angular || stack.vue || stack.react)) {
    const generators = Array.from(
      document.querySelectorAll<HTMLMetaElement>('meta[name="generator" i]'),
      (generator) => generator.content.trim(),
    );
    for (const content of generators) {
      if (!toolbarOnly && typeof stack.astro !== "object") {
        const astro = /^Astro(?:\s+v?(\d\S*))?$/i.exec(content);
        if (astro) stack.astro = versioned(astro[1]);
      }

      if (typeof stack.wordpress !== "object") {
        const wordpress = /^WordPress(?:\s+(\d\S*))?$/i.exec(content);
        if (wordpress) {
          const version = wordpress[1];
          // WordPress also publishes versions with two components, such as 6.9.
          stack.wordpress =
            version && version.length <= 64 && /^\d+\.\d+(?:\.\d+)?(?:-[\w.-]+)?$/.test(version)
              ? { version }
              : true;
        }
      }
    }

    if (!toolbarOnly) detectSitePlatforms(generators);

    if (!stack.wordpress) {
      const hasRestLink = !!document.querySelector('head link[rel="https://api.w.org/"][href]');
      const resources = document.querySelectorAll(
        'script:is([src*="wp-content/"], [src*="wp-includes/"]), ' +
          'link[rel~="stylesheet"]:is([href*="wp-content/"], [href*="wp-includes/"])',
      );
      let hasThemeAsset = false;
      let hasCoreAsset = false;
      for (const resource of Array.from(resources)) {
        const source = resource.getAttribute("src") ?? resource.getAttribute("href") ?? "";
        try {
          const asset = new URL(source, document.baseURI);
          if (!/^https?:$/.test(asset.protocol)) continue;
          if (hasRestLink && /\/wp-(?:content|includes)\//.test(asset.pathname)) {
            stack.wordpress = true;
            break;
          }
          if (asset.origin === window.location.origin) {
            hasThemeAsset ||= asset.pathname.includes("/wp-content/themes/");
            hasCoreAsset ||= asset.pathname.includes("/wp-includes/");
          }
        } catch {
          // Ignore invalid URLs and continue with the other resources.
        }
      }

      if (!stack.wordpress && hasThemeAsset) {
        // WordPress can inline a core stylesheet and annotate it with its original path.
        stack.wordpress =
          hasCoreAsset ||
          Array.from(document.querySelectorAll("style")).some((style) =>
            /\/\*#\s*sourceURL=\/(?:[^/\s]+\/)*wp-includes\/css\/[^\s]+\.css\s*\*\//.test(
              style.textContent ?? "",
            ),
          );
      }
    }
  }

  if (!toolbarOnly) {
    stack.astro ||= !!document.querySelector("astro-island[component-url]");
    detectStorefrontsAndPlugins();
    detectFrontendLibraries();
    detectAnalytics();
  }

  return { url, stack };
}
