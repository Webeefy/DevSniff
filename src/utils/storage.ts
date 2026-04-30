/**
 * Extract domain from a URL
 * Example: "https://github.com/user/repo" -> "github.com"
 */
export const getDomain = (url: string): string => {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch {
    return "";
  }
};

/**
 * Generate storage key for devStack by domain
 * Example: "devStack_github.com"
 */
export const getStorageKey = (domain: string): string => {
  return `devStack_${domain}`;
};
