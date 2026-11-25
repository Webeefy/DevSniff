# DevSniff

A Chrome extension that detects web technologies on the active page and reports versions when available.

## Features

- **Vue 2 and 3** and **Nuxt 2, 3, and 4**
- **React** and **Next.js**, including the Pages Router and App Router
- **Angular**, from the `ng-version` host attribute or Angular Ivy runtime data
- **Astro**, from generator metadata or interactive island markup
- **jQuery** alongside any framework, or on its own, when the page exposes `jQuery` or `$` globally

## How It Works

DevSniff checks the top-level document for framework instances, page metadata, and exposed browser globals. The popup shows technologies as it finds them and briefly retries against the same document to catch frameworks and libraries that initialize later.

The toolbar icon updates automatically after a page loads. When several supported frameworks are present, the icon priority is Angular, Vue, then React. Pages without any of these frameworks use the default DevSniff icon. Automatic detection requires site access for HTTP and HTTPS pages.

The popup lists each detected technology and shows **Version unknown** when the page provides a detection signal without an exact version. For Astro, a generator tag can expose the version, while interactive island markup can identify Astro on its own. When the React version is unavailable at runtime, DevSniff can read it from a same-origin Next.js webpack framework chunk or a preloaded React module already referenced by the page. The lookup continues if the popup closes. Its result, including an unknown version, is reused until the tab reloads or navigates.

## Installation

DevSniff requires Chrome 106 or later.

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Build the extension:
   ```bash
   npm run build
   ```
4. Open Chrome and navigate to `chrome://extensions/`
5. Enable **Developer mode** (toggle in the top-right corner)
6. Click **Load unpacked** and select the `dist/` folder

Open an HTTP or HTTPS page and click the DevSniff icon in your toolbar. Chrome restricts injection on some pages, including its internal pages and the Chrome Web Store.

## Development

Start the development server with hot reload:
```bash
npm run dev
```

Build for production (outputs to `dist/`):
```bash
npm run build
```

The build process runs TypeScript type checking first, then bundles with Vite.

### Manual Checks

After rebuilding, reload DevSniff on your browser's extensions page. Open a page matching each scenario and click the extension icon.

| Scenario | Expected result |
| --- | --- |
| Angular application exposing the host attribute | Angular with a version from `ng-version`. |
| Angular Material application | Angular. |
| Angular application rendering a PrimeNG button | Angular. |
| Static page without Angular | No Angular. |
| Astro page exposing generator metadata | Astro with an exact version from its generator tag. |
| Astro page with a preloaded React module | React with a version read from a preloaded module, alongside Astro with **Version unknown**. |
| Next.js application | React and Next.js with their versions. Astro should be absent. |

To check the toolbar icon, open an Angular page, a Vue page, a React page, and a page with none of these frameworks. Verify each icon before opening the popup. On a page that uses the React version fallback, reopen the popup after the lookup finishes and confirm it displays the result immediately. Reload or navigate to trigger a new lookup.

## Project Structure

- `public/` - Toolbar icon sources and PNGs used by the extension
- `src/popup/` - Extension popup UI (displays detection results)
- `src/background.ts` - Automatic toolbar detection and React version lookup
- `src/content/detectPage.ts` - Framework detector injected into the active page
- `src/content/readReactVersion.ts` - React version fallback for referenced bundles
- `src/types/` - Detection result types

## Technology Stack

- **Vue 3** - UI framework
- **TypeScript** - Type safety and strict mode
- **Vite** - Build tool
- **CRXJS** - Chrome extension bundler (Manifest v3)
- **Chrome Scripting API** - Top-level page inspection
