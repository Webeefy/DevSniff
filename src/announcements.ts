// Add an entry only for releases that should open Settings after an update.
const announcements: Record<string, string> = {
  "1.1.0": "Choose a palette, switch between light and dark, and show or hide technology icons.",
};

export const announcement = announcements[chrome.runtime.getManifest().version];
