import type { ObjectDirective } from "vue";

// Scale only the outer scene. Link cards and crops have their own internal zoom.
function fit(container: HTMLElement) {
  const scene = container.firstElementChild as HTMLElement | null;
  if (!scene || !container.clientWidth) return;
  const style = getComputedStyle(container);
  const width =
    container.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const height =
    container.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  scene.style.zoom = String(
    Math.min(
      1,
      width / scene.offsetWidth,
      container.classList.contains("inspection") ? height / scene.offsetHeight : Infinity,
    ),
  );
}
const observer = new ResizeObserver((entries) =>
  entries.forEach((entry) => fit(entry.target as HTMLElement)),
);
export const vFit: ObjectDirective<HTMLElement, boolean | undefined> = {
  mounted(el) {
    observer.observe(el);
  },
  updated(el, { value }) {
    if (value === false) {
      observer.unobserve(el);
      const scene = el.firstElementChild as HTMLElement | null;
      if (scene) scene.style.zoom = "1";
    } else {
      observer.observe(el);
      fit(el);
    }
  },
  unmounted(el) {
    observer.unobserve(el);
  },
};
