type Store = "chrome" | "firefox" | "edge";

const storeUrls: Record<Store, string | null> = {
  chrome: null,
  firefox: null,
  edge: null,
};

function detectStore(
  userAgent: string,
  brands: readonly { brand: string }[] = [],
): Store | undefined {
  const desktop = !/Android|iPhone|iPad|iPod|Mobile/i.test(userAgent);
  if (!desktop) return;
  if (/Firefox\//i.test(userAgent)) return "firefox";
  if (brands.some(({ brand }) => brand === "Microsoft Edge") || /\bEdg\//i.test(userAgent)) {
    return "edge";
  }

  if (
    brands.some(({ brand }) => brand === "Chromium" || brand === "Google Chrome") ||
    /(?:Chrome|Chromium)\//i.test(userAgent)
  ) {
    return "chrome";
  }
}

const browserNavigator = navigator as Navigator & {
  userAgentData?: { brands: readonly { brand: string }[] };
};
const preferredStore = detectStore(
  browserNavigator.userAgent,
  browserNavigator.userAgentData?.brands,
);
const list = document.querySelector<HTMLUListElement>(".store-list");
const featuredStores = document.querySelector<HTMLElement>("[data-featured-stores]");

for (const store of Object.keys(storeUrls) as Store[]) {
  const item = list?.querySelector<HTMLLIElement>(`[data-store="${store}"]`);
  const badge = item?.querySelector(".store-badge");
  if (!item || !badge) continue;

  const preferred = store === preferredStore;
  if (preferred) {
    list?.prepend(item);
    item.dataset.preferred = "";
  }

  const url = storeUrls[store];
  if (url) {
    const link = document.createElement("a");
    link.href = url;
    link.className = badge.className;
    badge.querySelector(".store-status")?.remove();
    link.append(...Array.from(badge.childNodes));
    badge.replaceWith(link);
  }

  if (preferred || !preferredStore) {
    const display = item.firstElementChild;
    if (featuredStores && display) {
      featuredStores.append(display.cloneNode(true));
      featuredStores.hidden = false;
    }
  }
}

const demo = document.querySelector<HTMLElement>("[data-tilt]");
const popup = demo?.querySelector<HTMLElement>(".popup");
const tiltAllowed = matchMedia(
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
);

if (demo && popup) {
  const reset = () => {
    popup.style.removeProperty("--tilt-x");
    popup.style.removeProperty("--tilt-y");
  };

  demo.addEventListener("pointermove", (event) => {
    if (!tiltAllowed.matches || event.pointerType !== "mouse") return;

    const bounds = demo.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    popup.style.setProperty("--tilt-x", `${-y * 8}deg`);
    popup.style.setProperty("--tilt-y", `${x * 8}deg`);
  });

  demo.addEventListener("pointerleave", reset);
  tiltAllowed.addEventListener("change", reset);
}
