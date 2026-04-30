# AGENTS.md

## Quick Facts

**Project:** Chrome extension (Manifest v3) with Vue 3, TypeScript, Vite, CRXJS.

**Build order matters:** `npm run build` runs `vue-tsc -b && vite build`. TypeScript check must pass first.

## Entrypoints & Structure

- **Popup UI:** `src/popup/main.ts` → `src/popup/App.vue`
- **Content script (MAIN world):** `src/content/main.ts` (detects Vue/Nuxt on pages)
- **Bridge script (ISOLATED world):** `src/content/bridge.ts` (relays to service worker)
- **Service Worker:** `src/service-worker/index.ts` (handles chrome.storage operations)
- **Manifest config:** `manifest.config.ts` (CRXJS auto-generates final manifest)
- **Detect logic:** `src/content/detect/` (detectVue.ts, detectNuxt.ts)
- **Storage utilities:** `src/utils/storage.ts` (domain extraction, storage key generation)

Path alias: `@/` = `src/` (configured in tsconfig.json)

## Extension Mechanics

### Data Flow

```
MAIN world (main.ts):
  Detects Vue/Nuxt → Creates devStack object
  → Sends via window.postMessage({type: "DEVSNIFF_DEVSTACK", domain, devStack})
       ↓
ISOLATED world (bridge.ts):
  Receives postMessage from MAIN world
  → Forwards to Service Worker via chrome.runtime.sendMessage()
       ↓
Service Worker (index.ts):
  Saves devStack to chrome.storage.local
  → Storage key: devStack_${domain} (e.g., devStack_github.com)
       ↓
Popup (App.vue on open):
  Queries active tab to get current domain
  → Retrieves devStack from chrome.storage.local with retry logic (3 attempts)
  → Displays framework detection results
```

### Content Scripts

**`src/content/main.ts` (MAIN world):**
- Injected into all URLs (`<all_urls>`, run_at: document_idle)
- Executes in MAIN world (can access page globals and window properties)
- **Timing:** Delayed 1000ms via `setTimeout()` to ensure DOM is ready
- Runs detection: `detectVue()` and `detectNuxt()`
- Sends devStack via `window.postMessage()` to bridge script
- Cannot access `chrome.runtime` directly (MAIN world limitation)

**`src/content/bridge.ts` (ISOLATED world):**
- Injected into all URLs (`<all_urls>`, run_at: document_start)
- Executes in ISOLATED world (has access to `chrome.runtime`)
- Listens for `window.postMessage()` from MAIN world
- Relays messages to Service Worker via `chrome.runtime.sendMessage()`
- Handles `saveDevStack` action

**Service Worker (`src/service-worker/index.ts`):**
- Listens for `chrome.runtime.onMessage` from bridge script
- Receives `saveDevStack` action with domain and devStack
- Saves to `chrome.storage.local` using `getStorageKey(domain)`
- Returns success/error response

### Popup

**`src/popup/App.vue`:**
- Gets active tab to extract current domain
- Uses `retryGetStorage()` for reliable data retrieval:
  - Queries `chrome.storage.local` with storage key
  - Retries up to 3 times with 200ms delays between attempts
  - Handles timing when content script hasn't completed yet
- Displays Vue/Nuxt detection results or "No framework detected"
- Shows current URL and domain for context

### Storage Strategy

- Domain-based keys: `devStack_${domain}`
- Keys persist across sessions
- Same domain = cached devStack reused (no re-detection unless page reloads)
- Multiple domains in same session each maintain separate data
- Storage retrieved with retry logic (no setTimeout hacks in main code)

**Permissions:** activeTab, scripting, contentSettings, storage, tabs

## Build Artifacts

- Dev: `npm run dev` → Vite dev server
- Production: `npm run build` → outputs to `dist/`
- Release: auto-zipped to `release/crx-{name}-{version}.zip` (vite-plugin-zip-pack)

Load unpacked extension from `dist/` in `chrome://extensions/` (Developer mode).

## TypeScript Config

Strict mode enabled:
- `strict: true`
- `strictNullChecks: true`
- `noUnusedLocals: true`

Types include Vite, CRXJS, and Chrome APIs (@types/chrome).

## Common Gotchas

1. **TypeScript check blocks build:** If `vue-tsc -b` fails, the entire build fails.
2. **Bridge script return type:** Content script calls `chrome.runtime.onMessage` callbacks. Must return `: boolean` to indicate async handling.
3. **Domain extraction is critical:** Both `main.ts` and `App.vue` use `getDomain()` from `src/utils/storage.ts`. Must use identical logic.
4. **Storage keys must match:** Content script saves as `devStack_${domain}`, popup retrieves with same key via `getStorageKey()`.
5. **Message type must match:** Main world sends `type: "DEVSNIFF_DEVSTACK"`, bridge listens for exact type match.
6. **Bridge runs first:** Bridge script has `run_at: document_start`, main script has `run_at: document_idle`. Bridge is ready before detection completes.
7. **No CI/tests/linting infrastructure** – none to worry about.
