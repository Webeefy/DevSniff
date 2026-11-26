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
}

export type { StackItem, DevStack };
