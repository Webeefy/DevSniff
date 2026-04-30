import { getStorageKey } from "@/utils/storage";

/**
 * Service Worker - Handles chrome.storage operations
 * Receives messages from bridge script (in isolated world) and saves to storage
 */

chrome.runtime.onMessage.addListener((request, sender, sendResponse): boolean => {
  if (request.action === "saveDevStack") {
    const { domain, devStack } = request;
    
    if (!domain) {
      console.error("[Service Worker] No domain provided");
      sendResponse({ success: false });
      return true;
    }

    try {
      const storageKey = getStorageKey(domain);
      chrome.storage.local.set({ [storageKey]: devStack });
      console.log(`[Service Worker] Saved devStack for domain: ${domain}`);
      sendResponse({ success: true });
    } catch (err) {
      console.error("[Service Worker] Error saving devStack:", err);
      sendResponse({ success: false });
    }
  }
  
  return true;
});
