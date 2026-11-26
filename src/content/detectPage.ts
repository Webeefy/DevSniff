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
    vue: false, nuxt: false, react: false, next: false, angular: false, astro: false,
    jquery: false, wordpress: false, shopify: false, woocommerce: false, elementor: false,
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

  function detectStorefrontsAndPlugins(): void {
    let hasShopifyStore = false;
    try {
      const shop = page.Shopify?.shop;
      hasShopifyStore = typeof shop === "string" && /^[a-z\d][a-z\d-]*\.myshopify\.com$/i.test(shop);
      stack.shopify = hasShopifyStore && !!document.querySelector('.shopify-section[id^="shopify-section-"]');
    } catch {
      // The page can expose globals through inaccessible getters.
    }

    let hasElementorMarkup = false;
    if (stack.wordpress) {
      try {
        const ajaxUrl = page.woocommerce_params?.wc_ajax_url;
        stack.woocommerce = (typeof ajaxUrl === "string" && /[?&]wc-ajax=/.test(ajaxUrl)) ||
          typeof page.wc?.wcSettings?.getSetting === "function";
      } catch {
        // Plugin assets can still identify WooCommerce.
      }

      try {
        const frontend = page.elementorFrontend;
        if (typeof frontend?.init === "function") {
          stack.elementor = true;
          stack.elementor = versioned(frontend.config?.version ?? page.elementorFrontendConfig?.version);
        }
      } catch {
        // Keep the runtime match if its version is inaccessible.
      }
      hasElementorMarkup = !stack.elementor &&
        !!document.querySelector("[data-elementor-type][data-elementor-id], .elementor-element[data-element_type][data-id]");
    }

    if (!stack.wordpress && (!hasShopifyStore || stack.shopify)) return;

    const assets = document.querySelectorAll(
      'script:is([src*="/cdn/shop/"], [src*="cdn.shopify.com/"], [src*="wp-content/plugins/"]), ' +
      'link[rel~="stylesheet"]:is([href*="/cdn/shop/"], [href*="cdn.shopify.com/"], [href*="wp-content/plugins/"])',
    );
    for (const element of Array.from(assets)) {
      const source = element.getAttribute("src") ?? element.getAttribute("href") ?? "";
      let asset: URL;
      try {
        asset = new URL(source, document.baseURI);
      } catch {
        continue;
      }
      if (!/^https?:$/.test(asset.protocol)) continue;

      const path = asset.pathname;
      if (hasShopifyStore && !stack.shopify) {
        stack.shopify = (asset.origin === window.location.origin && path.startsWith("/cdn/shop/")) ||
          (asset.hostname === "cdn.shopify.com" && /^\/s\/files\/(?:\d+\/)+t\/\d+\/assets\//.test(path));
      }
      if (!stack.wordpress) continue;

      if (path.includes("/wp-content/plugins/woocommerce/")) {
        stack.woocommerce ||= true;
        // WooCommerce registers its main frontend script using the plugin version.
        if (typeof stack.woocommerce !== "object" && /\/woocommerce\/assets\/js\/frontend\/woocommerce(?:\.min)?\.js$/.test(path)) {
          stack.woocommerce = versioned(asset.searchParams.get("ver"));
        }
      }
      if (hasElementorMarkup && !stack.elementor && /\/wp-content\/plugins\/elementor(?:-pro)?\//.test(path)) {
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
        ) return false;

        const fiber = Object.getOwnPropertyDescriptor(node, key)?.value as ReactFiber | undefined;
        const stateNode = fiber?.stateNode;
        return isContainer
          ? !!stateNode && typeof stateNode === "object" &&
              "containerInfo" in stateNode && stateNode.containerInfo === node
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
      stack.angular = (typeof context === "number" && Number.isInteger(context) && context >= 0) ||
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
          if (!toolbarOnly) stack.vue = versioned(vue2.$options._base?.version ?? vue2.constructor?.version);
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
    if (mountedReact && stack.angular && typeof stack.vue === "object" && typeof stack.nuxt === "object") break;
  }

  if (!toolbarOnly && !stack.nuxt && document.querySelector("script[data-nuxt-data], script#__NUXT_DATA__")) {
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
    const generators = document.querySelectorAll<HTMLMetaElement>('meta[name="generator" i]');
    for (const generator of Array.from(generators)) {
      const content = generator.content.trim();
      if (!toolbarOnly && typeof stack.astro !== "object") {
        const astro = /^Astro(?:\s+v?(\d\S*))?$/i.exec(content);
        if (astro) stack.astro = versioned(astro[1]);
      }

      if (typeof stack.wordpress !== "object") {
        const wordpress = /^WordPress(?:\s+(\d\S*))?$/i.exec(content);
        if (wordpress) {
          const version = wordpress[1];
          // WordPress also publishes versions with two components, such as 6.9.
          stack.wordpress = version && version.length <= 64 &&
            /^\d+\.\d+(?:\.\d+)?(?:-[\w.-]+)?$/.test(version)
            ? { version }
            : true;
        }
      }
    }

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
        stack.wordpress = hasCoreAsset || Array.from(document.querySelectorAll("style")).some(
          (style) => /\/\*#\s*sourceURL=\/(?:[^/\s]+\/)*wp-includes\/css\/[^\s]+\.css\s*\*\//.test(style.textContent ?? ""),
        );
      }
    }
  }

  if (!toolbarOnly) {
    stack.astro ||= !!document.querySelector("astro-island[component-url]");
    detectStorefrontsAndPlugins();
  }

  return { url, stack };
}
