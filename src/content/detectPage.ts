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

export interface PageDetection {
  url: string;
  stack: DevStack;
}

// Chrome serializes the function for injection, so its runtime helpers must be local.
export function detectPage(): PageDetection {
  const url = window.location.href;
  const stack: DevStack = { vue: false, nuxt: false };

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

  const elements = document.getElementsByTagName("*");
  for (let index = 0; index < elements.length; index++) {
    const element = elements[index] as AppElement;
    let vueApp: VueApp | undefined;
    let vue2: Vue2Instance | undefined;

    try {
      vueApp = element.__vue_app__;
      vue2 = element.__vue__;

      if (typeof stack.vue !== "object") {
        if (vueApp?._container === element) {
          stack.vue = true;
          stack.vue = versioned(vueApp.version);
        } else if (vue2?.$el === element && vue2.$options) {
          stack.vue = true;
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
          stack.nuxt = versioned(nuxtApp.versions?.nuxt);
        } else if (vue2?.$el === element && vue2.$options?.nuxt) {
          stack.nuxt = true;
        }
      }
    } catch {
      // Keep the Vue result and any Nuxt signal found before the version lookup.
    }

    if (typeof stack.vue === "object" && typeof stack.nuxt === "object") break;
  }

  if (!stack.nuxt && document.querySelector("script[data-nuxt-data], script#__NUXT_DATA__")) {
    stack.nuxt = true;
  }

  return { url, stack };
}
