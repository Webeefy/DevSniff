(() => {
  type ThemePreference = "system" | "light" | "dark";

  const storageKey = "devsniff-theme";
  let preference: ThemePreference = "system";

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "light" || saved === "dark") preference = saved;
  } catch {
    // The preference still works for the current page when storage is disabled.
  }

  function applyTheme() {
    if (preference === "system") {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = preference;
    }
  }

  applyTheme();

  document.addEventListener("DOMContentLoaded", () => {
    const control = document.querySelector<HTMLDetailsElement>(".theme-control");
    const trigger = control?.querySelector("summary");
    const icon = trigger?.querySelector("span");
    if (!control || !trigger || !icon) return;

    const options = control.querySelectorAll<HTMLButtonElement>("button[value]");

    function updateControl() {
      trigger?.setAttribute("aria-label", `Theme: ${preference}`);
      for (const option of options) {
        const selected = option.value === preference;
        option.setAttribute("aria-pressed", String(selected));
        if (selected && icon) icon.textContent = option.querySelector("span")?.textContent ?? "";
      }
    }

    control.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const selected = event.target.closest("button")?.value;
      if (selected !== "system" && selected !== "light" && selected !== "dark") return;

      preference = selected;
      applyTheme();
      updateControl();
      control.open = false;
      trigger.focus();

      try {
        if (preference === "system") {
          localStorage.removeItem(storageKey);
        } else {
          localStorage.setItem(storageKey, preference);
        }
      } catch {
        // Keep the current preference when storage is disabled.
      }
    });

    control.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !control.open) return;
      event.preventDefault();
      control.open = false;
      trigger.focus();
    });

    document.addEventListener("click", (event) => {
      if (event.target instanceof Node && !control.contains(event.target)) control.open = false;
    });

    updateControl();
    control.hidden = false;
  });
})();
