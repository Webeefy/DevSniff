type StackItem = boolean | { version: string };

interface DevStack {
  vue: StackItem;
  nuxt: StackItem;
  react: StackItem;
  next: StackItem;
  angular: StackItem;
  astro: StackItem;
  jquery: StackItem;
  wordpress: StackItem;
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
  bootstrap: StackItem;
  alpine: StackItem;
  htmx: StackItem;
  gsap: StackItem;
  angularjs: StackItem;
  sveltekit: StackItem;
}

export type { StackItem, DevStack };
