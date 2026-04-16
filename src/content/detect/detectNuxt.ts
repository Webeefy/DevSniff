import { stackItem } from "@/types/types";

interface DetectNuxtResult {
  vue: stackItem;
  nuxt: stackItem;
}

const detectNuxt = (): DetectNuxtResult | false => {
  const nuxtObj = (window as any)?.useNuxtApp?.();
  if (nuxtObj) {
    return {
      vue: { version: nuxtObj?.versions?.vue },
      nuxt: { version: nuxtObj?.versions?.nuxt },
    };
  }

  const nuxt2Data = (window as any)?.$nuxt;
  if (nuxt2Data) {
    return {
      vue: { version: nuxt2Data?.$_nuxtApp?.vueApp?.version || "2.?.?" },
      nuxt: { version: "2.?.?" },
    };
  }

  return false;
};

export { detectNuxt };
