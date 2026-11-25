type StackItem = boolean | { version: string };

interface DevStack {
  vue: StackItem;
  nuxt: StackItem;
  react: StackItem;
  next: StackItem;
  angular: StackItem;
  astro: StackItem;
  jquery: StackItem;
}

export type { StackItem, DevStack };
