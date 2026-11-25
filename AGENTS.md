# AGENTS.md

## Quick Facts

**Project:** Chrome extension (Manifest v3) with Vue 3, TypeScript, Vite, CRXJS.

**Build order matters:** `npm run build` runs `vue-tsc -b && vite build`. TypeScript check must pass first.

## Entrypoints & Structure

- **Popup UI:** `src/popup/main.ts` → `src/popup/App.vue`
- **Page detector:** `src/content/detectPage.ts` (executes in the active tab's MAIN world)
- **React version fallback:** `src/content/readReactVersion.ts` (executes in the active tab's isolated world)
- **Manifest config:** `manifest.config.ts` (CRXJS generates the final manifest)
- **Result types:** `src/types/types.ts`

Path alias: `@/` = `src/` (configured in tsconfig.json)

## Extension Mechanics

- Opening the popup grants temporary access through `activeTab`. The popup queries the active tab and uses `chrome.scripting.executeScript()` to inspect its top-level HTTP or HTTPS document.
- Chrome returns the page URL and detection result directly to the popup. Results are kept in popup memory.
- The popup displays results as they appear and retries for up to 1200ms to catch late initialization. Retries and the React version fallback target the document ID returned by the first injection. Tab navigation invalidates the result.
- `DevStack` stores each technology independently. `false` means no match, `true` means a match without an exact version, and `{ version }` means an exact version is available. Add a popup entry in `src/popup/App.vue` when adding a technology.
- The React fallback reads one same-origin framework chunk or preloaded React module already referenced by the page. It treats the JavaScript as text and has a 1500ms timeout and a 512 KiB response limit.
- Chrome serializes functions passed to `executeScript()`. Keep runtime dependencies inside each injected function and verify the production build after editing either detector.
- Chrome 106 or later is required for document IDs.

**Permissions:** activeTab, scripting

## Build Artifacts

- Dev: `npm run dev` → Vite dev server
- Production: `npm run build` → outputs to `dist/`
- Release: auto-zipped to `release/crx-{name}-{version}.zip` (vite-plugin-zip-pack)

Load unpacked extension from `dist/` in `chrome://extensions/` (Developer mode).

## Verification

- Run `npm run build` after changing detection or popup code. Reload the unpacked extension after rebuilding.
- For new detectors, check a positive match, a page with several technologies, and an unrelated page with similar markup. Use the README's manual check scenarios as a starting point.

## Repository Conventions

- Write code, comments, documentation, and commits in English.
- Name new branches `<type>/<short-kebab-case-description>` unless the user specifies a name. Keep commit messages and pull requests free of Codex attribution and session links.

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
