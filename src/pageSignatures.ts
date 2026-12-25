export const pageSignatures = {
  next: 'script#__NEXT_DATA__[type="application/json"]',
  nuxtData: "script[data-nuxt-data]",
  nuxtLegacy: "script#__NUXT_DATA__",
  astro: "astro-island[component-url]",
  angular: "[ng-version]",
  angularPlaceholder: "0.0.0-PLACEHOLDER",
  inlineJavaScript: 'script:not([src])',
  javaScriptMime: /^(?:module|(?:application|text)\/javascript)$/.source,
  vitePressHashMap: /^\s*window\.__VP_HASH_MAP__\s*=\s*JSON\.parse\(\s*["']\{/.source,
  vitePressSiteData: /\)\s*;\s*window\.__VP_SITE_DATA__\s*=\s*JSON\.parse\(\s*["']\{/.source,
  generator: {
    astro: /^Astro(?:\s+v?(\d\S*))?$/i.source,
    wordpress: /^WordPress(?:\s+(\d\S*))?$/i.source,
    wix: /^Wix(?:\.com)?(?: Website Builder)?$/i.source,
    squarespace: /^Squarespace$/i.source,
    tilda: /^Tilda(?: Publishing)?$/i.source,
    joomla: /^Joomla!?(?:\s+(\d+(?:\.\d+){0,2}(?:-[\w.-]+)?))?(?:\s+-\s+Open Source Content Management(?: System)?)?$/i.source,
    drupal: /^Drupal(?:\s+(\d+(?:\.\d+){0,2}(?:-[\w.-]+)?))?(?:\s+\(https?:\/\/(?:www\.)?drupal\.org\/?\))?$/i.source,
    ghost: /^Ghost(?:\s+(\d+(?:\.\d+){0,2}(?:-[\w.-]+)?))?$/i.source,
  },
  version: /^\d+\.\d+\.\d+(?:-[\w.-]+)?(?:\+[\w.-]+)?$/.source,
  wordpressVersion: /^\d+\.\d+(?:\.\d+)?(?:-[\w.-]+)?$/.source,
  bootstrap: {
    "cdn.jsdelivr.net": /^\/npm\/bootstrap(?:@([^/]+))?\/dist\/css\/bootstrap(?:\.rtl)?(?:\.min)?\.css$/.source,
    "unpkg.com": /^\/bootstrap(?:@([^/]+))?\/dist\/css\/bootstrap(?:\.rtl)?(?:\.min)?\.css$/.source,
    "cdnjs.cloudflare.com": /^\/ajax\/libs\/twitter-bootstrap\/([^/]+)\/css\/bootstrap(?:\.rtl)?(?:\.min)?\.css$/.source,
    "maxcdn.bootstrapcdn.com": /^\/bootstrap\/([^/]+)\/css\/bootstrap(?:\.min)?\.css$/.source,
    "stackpath.bootstrapcdn.com": /^\/bootstrap\/([^/]+)\/css\/bootstrap(?:\.min)?\.css$/.source,
  },
  htmx: {
    "cdn.jsdelivr.net": /^\/(?:npm\/)?htmx\.org(?:@([^/]+))?(?:\/dist\/htmx(?:\.esm)?(?:\.min)?\.js|\/?)$/.source,
    "unpkg.com": /^\/(?:npm\/)?htmx\.org(?:@([^/]+))?(?:\/dist\/htmx(?:\.esm)?(?:\.min)?\.js|\/?)$/.source,
    "cdnjs.cloudflare.com": /^\/ajax\/libs\/htmx\/([^/]+)\/htmx(?:\.min)?\.js$/.source,
  },
};

export type PageSignatures = typeof pageSignatures;
