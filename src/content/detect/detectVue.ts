import type { stackItem } from "../../types/types";

const detectVue = (): stackItem => {
  if ((window as any)?.__VUE_DEVTOOLS_GLOBAL_HOOK__) {
    const appEl = document?.querySelector("#app");
    if (!appEl) {
      return false; // Vue devtools hook exists, but no app element found
    }
    const version = (appEl as any)?.__vue_app__?.version;

    return version ? { version } : true;
  }

  return false;
};

export { detectVue };
