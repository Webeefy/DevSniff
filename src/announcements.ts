// Add an entry only for releases that should open Settings after an update.
const announcements: Record<string, string> = {};

export const announcement = announcements[chrome.runtime.getManifest().version];
