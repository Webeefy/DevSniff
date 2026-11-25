# DevSniff

A Chrome extension that detects web technologies on the active page and reports versions when available.

## Features

- **Vue 2 and 3** and **Nuxt 2, 3, and 4**
- **React** and **Next.js**, including the Pages Router and App Router
- **Astro**, from generator metadata or interactive island markup
- **jQuery** alongside any framework, or on its own, when the page exposes `jQuery` or `$` globally

## How It Works

DevSniff checks the top-level document for framework instances, page metadata, and exposed browser globals. It shows technologies as it finds them and briefly retries against the same document to catch frameworks and libraries that initialize later. Results stay in the popup for that inspection.

The toolbar icon shows the Vue or React logo after DevSniff detects it in the inspected tab. Vue takes priority when both are present. Pages with neither use the default DevSniff icon.

The popup lists each detected technology and shows **Version unknown** when the page provides a detection signal without an exact version. For Astro, a generator tag can expose the version, while interactive island markup can identify Astro on its own. When the React version is unavailable at runtime, DevSniff can read it from a same-origin Next.js webpack framework chunk or a preloaded React module already referenced by the page.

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
| Astro page exposing generator metadata | Astro with an exact version from its generator tag. |
| Astro page with a preloaded React module | React with a version read from a preloaded module, alongside Astro with **Version unknown**. |
| Next.js application | React and Next.js with their versions. Astro should be absent. |

To check the toolbar icon, inspect a Vue page, a React page, and a page with neither. The icon should match the detection for each tab.

## Project Structure

- `public/` - Toolbar icon sources and PNGs used by the extension
- `src/popup/` - Extension popup UI (displays detection results)
- `src/content/detectPage.ts` - Framework detector injected into the active page
- `src/content/readReactVersion.ts` - React version fallback for referenced bundles
- `src/types/` - Detection result types

## Technology Stack

- **Vue 3** - UI framework
- **TypeScript** - Type safety and strict mode
- **Vite** - Build tool
- **CRXJS** - Chrome extension bundler (Manifest v3)
- **Chrome Scripting API** - On-demand inspection of the active tab
