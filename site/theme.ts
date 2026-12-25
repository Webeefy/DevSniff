(() => {
  const storageKey = "devsniff-theme";
  const root = document.documentElement;

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "light" || saved === "dark") root.dataset.theme = saved;
  } catch {
    // Use the system theme when storage is disabled.
  }

  document.addEventListener("DOMContentLoaded", () => {
    const button = document.querySelector<HTMLButtonElement>(".theme-control");
    const icon = button?.querySelector("span");
    if (!button || !icon) return;

    const systemTheme = matchMedia("(prefers-color-scheme: dark)");

    function nextTheme() {
      const current = root.dataset.theme ?? (systemTheme.matches ? "dark" : "light");
      return current === "dark" ? "light" : "dark";
    }

    const updateButton = () => {
      const next = nextTheme();
      const label = `Switch to ${next} theme`;
      icon.textContent = next === "dark" ? "☾" : "☼";
      button.setAttribute("aria-label", label);
      button.title = label;
    };

    button.addEventListener("click", () => {
      const next = nextTheme();
      root.dataset.theme = next;
      updateButton();

      try {
        localStorage.setItem(storageKey, next);
      } catch {
        // Keep the selected theme for the current page.
      }
    });

    systemTheme.addEventListener("change", updateButton);
    updateButton();
    button.hidden = false;
  });
})();
