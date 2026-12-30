# AGENTS.md

## Quick Facts

**Project:** Manifest V3 extension for Chrome, Brave, Edge, and Firefox, built with Vue 3, TypeScript, Vite, and WXT.

**Build order matters:** `npm run build` runs `vue-tsc -b && wxt zip`. TypeScript check must pass first.

**Design:** Read the [DevSniff design guide](docs/DESIGN.md) and review the interactive preview before changing the website, popup, logos or promotional artwork. The guide records the approved visual direction and the scope of the landing page redesign.

## Entrypoints & Structure

- **Website:** Nuxt prerenders `site/app/pages/` with the shared layout in `site/app/layouts/default.vue`. The website, design preview and production popup share `shared/popup/DevSniffPopup.vue`. The Privacy page renders `PRIVACY.md`. Store URLs live in `site/stores.ts`, and browser selection lives in `site/landing.ts`. The site and README use the same `/install/<store>` redirects.
- **Popup UI:** `src/entrypoints/popup/index.html` → `src/popup/main.ts` → `src/popup/App.vue`, with styles in `src/popup/style.scss`. `src/popup/usePageScan.ts` owns the scan lifecycle, and `src/popup/technologyGroups.ts` builds the groups shown in the popup.
- **Design preview:** Run `npm run dev:design` to open `docs/design-preview.html`. The Vue components and typed sample scans live in `docs/design/` and run independently of the extension. Update it alongside visible popup changes.
- **Page detectors:** `src/content/detectPage.ts` checks the core frameworks and WordPress. `src/content/detectSupplemental.ts` checks libraries, other site platforms, storefronts, and plugins. `src/content/detectAnalytics.ts` checks analytics. All three execute in the active tab's MAIN world.
- **Server & Hosting:** `src/serverHosting.ts` matches response headers and reads cached response metadata.
- **React version fallback:** `src/content/readReactVersion.ts` (executes in the active tab's isolated world)
- **WordPress version fallback:** `src/content/readWordPressVersion.ts` (executes in the active tab's isolated world)
- **Background script:** `src/entrypoints/background.ts` starts `src/background.ts` (toolbar detection, React version lookups, and main-document response capture). It runs as a service worker in Chromium and an event page in Firefox.
- **Manifest config:** `wxt.config.ts` (WXT generates the final manifest for each browser)
- **Result types:** `src/types/types.ts`

Path alias: `@/` = `src/` (configured in tsconfig.json)

## Extension Mechanics

- Opening the popup grants temporary access through `activeTab`. The popup queries the active tab and uses `chrome.scripting.executeScript()` to inspect its top-level HTTP or HTTPS document.
- The popup displays results as they appear and rescans for up to 1200ms to catch late initialization. The supplemental and analytics scans, retries, and both version fallbacks target the document ID returned by the first core injection. A new top-level document or a change to the URL before the fragment invalidates the result. Fragment changes update the displayed URL and preserve the scan and version lookups.
- When adding a page detector, update `DevStack` in `src/types/types.ts`, initialize and populate its result in the relevant detector in `src/content/`, and add a display entry in `src/popup/technologyGroups.ts`. Each result is independent. `false` means no match, `true` means a match without an exact version, and `{ version }` means an exact version is available.
- The background script updates the tab's toolbar icon after the top-level page loads and after same-document navigation. For fragment changes, it waits 300ms after the last update and keeps the current icon while it scans. The priority is Angular, Vue, React, then WordPress, including when a higher-priority technology appears during a later retry. A page with none of these technologies uses the default icon.
- The background script calls `detectPage(true)` for icon scans. Gate popup-only detection behind the `toolbarOnly` check.
- Analytics detection uses script references, resource timing entries, and exposed tag configuration already present in the document. Consent and browser settings affect what the detector can see.
- The React fallback reads same-origin framework chunks or preloaded React modules that the page references or has loaded. On GitHub it can also read the public React script on GitHub’s asset CDN without credentials. It treats JavaScript as text and has a 1500ms timeout, an eight-request limit, a 512 KiB per-response limit, and a 1 MiB total read budget. The background script deduplicates in-flight lookups and caches completed results in session storage by tab, document ID, and URL without its fragment.
- The WordPress version fallback reads the generator from an advertised same-origin RSS feed or derives the standard feed path from a same-origin theme asset. It checks up to 64 KiB of the feed with a 1500ms timeout.
- Server & Hosting uses `webRequest` to read the response headers and available remote IP for top-level HTTP and HTTPS documents. The background script associates the final response with the committed document ID and stores the matches and remote IP in session storage.
- Chrome serializes functions passed to `executeScript()`. Keep runtime dependencies inside each injected function and verify the production build after editing an injected function.
- Document IDs require Chrome 106 or Firefox 153 or later.

**Permissions** are `activeTab`, `scripting`, `storage`, `webNavigation`, `webRequest`, and HTTP/HTTPS site access.

## Build Artifacts

- Dev: `npm run dev` for Chromium and `npm run dev:firefox` for Firefox. See [Browser configuration](CONTRIBUTING.md#browser-configuration) for choosing Brave or another executable in `.env.local`.
- Website: `npm run dev:site` → site preview, `npm run build:site` → `site/.output/public/`
- Chromium production: `npm run build` → `release/chrome-mv3/` and `release/crx-{name}-{version}.zip`
- Firefox production: `npm run build:firefox` → `release/firefox-mv3/` and `release/firefox-{name}-{version}.zip`

Enable Developer mode and load `release/chrome-mv3/` as an unpacked extension at `chrome://extensions/`, `brave://extensions/`, or `edge://extensions/`.

In Firefox, open `about:debugging#/runtime/this-firefox` and choose **Load Temporary Add-on**. Select `release/firefox-mv3/manifest.json` or the Firefox ZIP.

## Extension releases

Record user-facing changes under `Unreleased` in [CHANGELOG.md](CHANGELOG.md). Follow [Releasing DevSniff](docs/RELEASING.md) to prepare a version, run the draft release workflow from `main`, and publish after review.

## Website deployment

The [website workflow](.github/workflows/deploy-site.yml) builds with Node.js 24 and deploys to Cloudflare Pages when a push to `main` changes the site, `PRIVACY.md`, or a build input covered by its path filters. It uses the GitHub Actions repository secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and `CLOUDFLARE_PROJECT_NAME`. Use the exact Pages project name from Cloudflare’s Workers & Pages dashboard.

## Toolbar Icons

- `public/logo.svg`, `public/logo-angular.svg`, `public/logo-vue.svg`, `public/logo-react.svg`, and `public/logo-wordpress.svg` are the icon sources. Run `node scripts/render-icons.ts` with librsvg installed to regenerate both palettes of 16×16 and 32×32 PNGs after editing a source. When editing `public/logo.svg`, also regenerate the 48×48 `public/logo.png` and 128×128 `public/logo-128.png` icons declared in the manifest. The 128×128 icon has 16 pixels of transparent padding on each side.
- Use the same square pixel window across toolbar variants and preserve each technology mark's original aspect ratio.

## Verification

- Run `npm run build:site` after website changes. Check `/` and `/privacy/`. For store changes, verify the featured store in desktop Chrome, Firefox, and Edge, and check that all store options remain available in the list. On mobile or in an unrecognized browser, verify the website shows all stores.
- Run `npm run build` after changing detection or popup code. Reload the unpacked extension in Brave after rebuilding.
- For popup changes, check results, version lookup, scanning, empty results, and restricted pages. Check that long URLs truncate with a full hover title and that long results scroll without hiding the header.
- For navigation changes, check that frequent fragment updates preserve popup results and that reloads and path or query changes invalidate them.
- For Server & Hosting changes, check that header matches display their source, that redirects and iframes do not supply results for the main document, and that a new document cannot reuse the previous document's results. Check that the popup displays the connection IP reported by the browser, including loopback addresses when applicable.
- For new detectors, check a positive match, coexistence with another detected technology, and an unrelated page with similar signals. Record the observed result and date.
- For analytics checks, confirm the expected tag is visible in the test page. Apply consent or interaction where the test case calls for it.
- For toolbar icon changes, check an Angular page, a Vue page, a React page, a WordPress page, and a page with none of these technologies. When multiple technologies with icons are detected, verify that the toolbar shows the highest-priority icon.

## Repository Conventions

- Use TypeScript for extension logic, site behavior, and build configuration. Keep existing Node `.mjs` entry points where they fit.
- Use Vue 3 with `<script setup lang="ts">` for the popup and interactive preview. Use Nuxt SSG for public content and static HTML for simple artwork templates.
- Use SCSS for first-party stylesheets and Vue style blocks. Prefer CSS custom properties for tokens and component values. Use Sass variables only for build-time needs, such as values in media queries.
- Use Node.js 24 and `npm ci`. Run `npm run format` to format files and `npm run lint:fix` for linter fixes. Run `npm run check` for the same checks and builds as CI.
- Enable the tracked pre-commit hook with `git config core.hooksPath .githooks`. It checks staged files with Oxfmt, ESLint, and Stylelint.
- Write code, comments, documentation, and commits in English.
- Name new branches `<type>/<short-kebab-case-description>` unless the user specifies a name. Keep commit messages and pull requests free of Codex attribution and session links.

## TypeScript Config

Strict mode enabled:

- `strict: true`
- `strictNullChecks: true`
- `noUnusedLocals: true`

Types include Vite and Chrome APIs (@types/chrome). Import WXT helpers explicitly.

## Common Gotchas

1. **TypeScript check blocks build:** If `vue-tsc -b` fails, the entire build fails.
2. **Browser-restricted pages:** Browsers block script injection on some pages, including their internal pages and the Chrome Web Store.
3. **Extension verification is manual.**
