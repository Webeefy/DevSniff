type StackItem = boolean | { version: string };

interface CoreStack {
  vue: StackItem;
  nuxt: StackItem;
  react: StackItem;
  next: StackItem;
  angular: StackItem;
  astro: StackItem;
  wordpress: StackItem;
}

interface SupplementalStack {
  jquery: StackItem;
  shopify: StackItem;
  woocommerce: StackItem;
  elementor: StackItem;
  wix: StackItem;
  squarespace: StackItem;
  tilda: StackItem;
  webflow: StackItem;
  joomla: StackItem;
  drupal: StackItem;
  bitrix: StackItem;
  ghost: StackItem;
  hubspot: StackItem;
  emotion: StackItem;
  bootstrap: StackItem;
  alpine: StackItem;
  htmx: StackItem;
  gsap: StackItem;
  litElement: StackItem;
  polymer: StackItem;
  angularjs: StackItem;
  sveltekit: StackItem;
}

interface AnalyticsStack {
  gtm: StackItem;
  ga4: StackItem;
  metrica: StackItem;
  metaPixel: StackItem;
  clarity: StackItem;
}

type DevStack = CoreStack & SupplementalStack & AnalyticsStack;

interface PageDetection<T> {
  url: string;
  stack: T;
}

export type { AnalyticsStack, CoreStack, DevStack, PageDetection, StackItem, SupplementalStack };
