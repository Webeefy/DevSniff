type stackItem = boolean | { version: string };

interface DevStack {
  nuxt?: stackItem;
  vue?: stackItem;
}

export type { stackItem, DevStack };
