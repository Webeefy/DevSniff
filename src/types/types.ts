type StackItem = boolean | { version: string };

interface DevStack {
  nuxt: StackItem;
  vue: StackItem;
}

export type { StackItem, DevStack };
