/**
 * Bridge Script (ISOLATED world)
 * Relays detection messages from MAIN world to Service Worker
 * 
 * - MAIN world (main.ts) can't access chrome.runtime
 * - ISOLATED world (this script) has access to chrome.runtime
 * - Communication: MAIN → postMessage → ISOLATED → chrome.runtime.sendMessage → Service Worker
 */

window.addEventListener("message", (event) => {
  // Only process messages from this window (security check)
  if (event.source !== window) return;

  // Handle devStack detection results from MAIN world
  if (event.data.type === "DEVSNIFF_DEVSTACK") {
    const { domain, devStack } = event.data;

    if (!domain) {
      console.error("[Bridge] No domain provided");
      return;
    }

    // Forward to service worker
    chrome.runtime.sendMessage(
      { action: "saveDevStack", domain, devStack },
      (response) => {
        if (response?.success) {
          console.log(`[Bridge] Saved devStack for domain: ${domain}`);
        } else {
          console.error(`[Bridge] Failed to save devStack for domain: ${domain}`);
        }
      }
    );
  }
});

