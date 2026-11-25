# AGENTS.md

## Quick Facts

**Project:** Chrome extension (Manifest v3) with Vue 3, TypeScript, Vite, CRXJS.

**Build order matters:** `npm run build` runs `vue-tsc -b && vite build`. TypeScript check must pass first.

## Entrypoints & Structure

- **Popup UI:** `src/popup/main.ts` → `src/popup/App.vue`
- **Page detector:** `src/content/detectPage.ts` (executes in the active tab's MAIN world)
- **Manifest config:** `manifest.config.ts` (CRXJS generates the final manifest)
- **Result types:** `src/types/types.ts`

Path alias: `@/` = `src/` (configured in tsconfig.json)

## Extension Mechanics

- Opening the popup grants temporary access through `activeTab`. The popup queries the active tab and uses `chrome.scripting.executeScript()` to inspect its top-level HTTP or HTTPS document.
- Chrome returns the page URL and detection result directly to the popup. Results are kept in popup memory.
- If Vue has not mounted, the popup retries for up to 1200ms. Retries target the document ID returned by the first injection. Tab navigation invalidates the result.
- The detector inspects mounted Vue instances and Nuxt runtime or payload markers. An exact version is displayed when the runtime exposes it.
- Chrome serializes the injected function, so keep its runtime helpers inside `detectPage()` and check the production build.
- Chrome 106 or later is required for document IDs.

**Permissions:** activeTab, scripting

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
2. **Browser-restricted pages:** Chrome blocks script injection on some pages, including its internal pages and the Chrome Web Store.
3. **No CI, tests, or linting infrastructure.**
