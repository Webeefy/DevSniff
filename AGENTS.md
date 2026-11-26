# AGENTS.md

## Quick Facts

**Project:** Manifest V3 extension for Chrome, Brave, and Firefox, built with Vue 3, TypeScript, Vite, and CRXJS.

**Build order matters:** `npm run build` runs `vue-tsc -b && vite build`. TypeScript check must pass first.

## Entrypoints & Structure

- **Popup UI:** `src/popup/main.ts` → `src/popup/App.vue`, with styles in `src/popup/style.scss`
- **Popup design preview:** `docs/design-preview.html` is a standalone reference with sample states. Update it alongside visible popup changes.
- **Page detector:** `src/content/detectPage.ts` (executes in the active tab's MAIN world)
- **React version fallback:** `src/content/readReactVersion.ts` (executes in the active tab's isolated world)
- **WordPress version fallback:** `src/content/readWordPressVersion.ts` (executes in the active tab's isolated world)
- **Background script:** `src/background.ts` (toolbar detection and React version lookups). It runs as a service worker in Chromium and an event page in Firefox.
- **Manifest config:** `manifest.config.ts` (CRXJS generates the final manifest)
- **Result types:** `src/types/types.ts`

Path alias: `@/` = `src/` (configured in tsconfig.json)

## Extension Mechanics

- Opening the popup grants temporary access through `activeTab`. The popup queries the active tab and uses `chrome.scripting.executeScript()` to inspect its top-level HTTP or HTTPS document.
- The popup keeps the returned page URL and detection result in memory. It displays results as they appear and rescans for up to 1200ms to catch late initialization. Retries and both version fallbacks target the document ID returned by the first injection. Tab navigation invalidates the result.
- When adding a technology, update `DevStack` in `src/types/types.ts`, initialize and populate its result in `src/content/detectPage.ts`, and add a display entry in `src/popup/App.vue`. Each result is independent. `false` means no match, `true` means a match without an exact version, and `{ version }` means an exact version is available.
- The background script updates the tab's toolbar icon after the top-level page loads and after same-document navigation. The priority is Angular, Vue, React, then WordPress, including when a higher-priority technology appears during a later retry. A page with none of these technologies uses the default icon.
- The background script calls `detectPage(true)` for icon scans. Gate popup-only detection behind the `toolbarOnly` check.
- Analytics detection uses script references, resource timing entries, and exposed tag configuration already present in the document. Consent and browser settings affect what the detector can see.
- The React fallback reads one same-origin framework chunk or preloaded React module already referenced by the page. It treats the JavaScript as text and has a 1500ms timeout and a 512 KiB response limit. The background script deduplicates in-flight lookups and keeps completed results in session storage until the tab navigates, reloads, or closes.
- The WordPress version fallback reads the generator from an advertised same-origin RSS feed or derives the standard feed path from a same-origin theme asset. It checks up to 64 KiB of the feed with a 1500ms timeout.
- Chrome serializes functions passed to `executeScript()`. Keep runtime dependencies inside each injected function and verify the production build after editing an injected function.
- Document IDs require Chrome 106 or Firefox 153 or later.

**Permissions:** activeTab, scripting, storage, webNavigation, and HTTP/HTTPS site access

## Build Artifacts

- Dev: `npm run dev` → Vite dev server
- Chromium production: `npm run build` → `dist/` and `release/crx-{name}-{version}.zip`
- Firefox production: `npm run build:firefox` → `dist-firefox/` and `release/firefox-{name}-{version}.zip`

Enable Developer mode and load `dist/` as an unpacked extension at `brave://extensions/` or `chrome://extensions/`.

In Firefox, open `about:debugging#/runtime/this-firefox` and choose **Load Temporary Add-on**. Select `dist-firefox/manifest.json` or the Firefox ZIP.

## Toolbar Icons

- `public/logo.svg`, `public/logo-angular.svg`, `public/logo-vue.svg`, `public/logo-react.svg`, and `public/logo-wordpress.svg` are the icon sources. Regenerate the corresponding 16×16 and 32×32 PNGs after editing a source. When editing `public/logo.svg`, also regenerate `public/logo.png`, the 48×48 extension icon declared in the manifest.
- Use the same square pixel window across toolbar variants and preserve each technology mark's original aspect ratio.

## Verification

- Run `npm run build` after changing detection or popup code. Reload the unpacked extension in Brave after rebuilding.
- For popup changes, check results, version lookup, scanning, empty results, and restricted pages. Check that long URLs truncate with a full hover title and that long results scroll without hiding the header.
- For new detectors, check a positive match, coexistence with another detected technology, and an unrelated page with similar signals. Record the observed result and date.
- For analytics checks, confirm the expected tag is visible in the test page. Apply consent or interaction where the test case calls for it.
- For toolbar icon changes, check an Angular page, a Vue page, a React page, a WordPress page, and a page with none of these technologies. When multiple technologies with icons are detected, verify that the toolbar shows the highest-priority icon.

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
2. **Browser-restricted pages:** Browsers block script injection on some pages, including their internal pages and the Chrome Web Store.
3. **No CI, tests, or linting infrastructure.**
