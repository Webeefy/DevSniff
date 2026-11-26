# DevSniff

A Manifest V3 extension for Chrome and Brave that detects web technologies on the active page and reports versions when available.

## Features

- **Vue 2 and 3** and **Nuxt 2, 3, and 4**
- **React** and **Next.js**, including the Pages Router and App Router
- **Angular**, from the `ng-version` host attribute or Angular Ivy runtime data
- **AngularJS**, from its browser runtime, and **SvelteKit**, from its client bootstrap and entry modules
- **Bootstrap, Alpine.js, htmx, and GSAP**, from browser runtimes or supported Bootstrap and htmx package CDN URLs
- **Astro**, from generator metadata or interactive island markup
- **jQuery** alongside any framework, or on its own, when the page exposes `jQuery` or `$` globally
- **WordPress**, from generator metadata, a WordPress REST API link paired with a WordPress asset, or theme files paired with core assets or inline core CSS
- **Shopify**, from storefront runtime data paired with theme sections or theme assets on themed storefronts
- **WooCommerce** and **Elementor**, from plugin assets or frontend runtime on WordPress pages. Elementor requires matching page markup when detected from assets.
- **Wix, Squarespace, Tilda, Webflow, Joomla, Drupal, 1C-Bitrix, and Ghost**, from platform metadata or corroborating page and runtime signals
- **Google Tag Manager, Google Analytics 4, Yandex.Metrica, Meta Pixel, and Microsoft Clarity**, from tag configuration or resources visible on the active page

## How It Works

DevSniff checks the active tab's top-level HTTP or HTTPS document for framework instances, metadata, browser globals, and asset references. The popup lists technologies independently and rescans the same document for up to 1.2 seconds to catch late initialization.

The toolbar icon updates automatically after a page loads. The icon priority is Angular, Vue, React, then WordPress. Pages without any of these technologies use the default DevSniff icon. Automatic detection requires site access for HTTP and HTTPS pages.

The popup lists each detected technology and shows **Version unknown** when the page provides a detection signal without an exact version. For Astro, a generator tag can expose the version, while interactive island markup can identify Astro on its own. When the React version is unavailable at runtime, DevSniff can read it from a same-origin Next.js webpack framework chunk or a preloaded React module already referenced by the page. The lookup continues if the popup closes. Its result, including an unknown version, is reused until the tab reloads or navigates.

Analytics detection uses tag configuration and resources the page already references or requests. Consent choices and browser settings affect which tags become visible.

If a page shows WordPress without a version, the popup checks the generator in its same-origin RSS feed. It uses the advertised feed or derives the standard feed path from a same-origin theme asset.

## Installation

Use Chrome 106 or later, or a current version of Brave.

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Build the extension:
   ```bash
   npm run build
   ```
4. Open `chrome://extensions/` in Chrome or `brave://extensions/` in Brave
5. Enable **Developer mode** (toggle in the top-right corner)
6. Click **Load unpacked** and select the `dist/` folder

Open an HTTP or HTTPS page and click the DevSniff icon in your toolbar. Browsers restrict extension access on some pages, including internal browser pages and the Chrome Web Store.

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

### Visual Design

Open the [Console design preview](docs/design-preview.html) locally to switch between sample popup states. The preview uses sample data and is kept in the repository for design review.

- Use the existing [DevSniff mark](public/logo.svg), graphite surfaces, and warm gray text. Amber marks scan activity, version lookups, and blocked or failed scans.
- Keep the domain prominent and the full URL available on hover. Use monospace in the popup, dashed dividers between categories, and a right-aligned version column.
- Carry the mark, palette, and understated styling into the landing page. Use a readable UI font for headings and body text, and show a screenshot of the working popup with real detection results.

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
| WordPress page exposing core assets | WordPress, with a version if the page exposes it. |
| WordPress page with theme files, core CSS, and an RSS feed | WordPress from theme and core CSS signals, with a version from its RSS feed. |

To check the toolbar icon, open an Angular page, a Vue page, a React page, a WordPress page, and a page with none of these technologies. Verify each icon before opening the popup. On a WordPress page with Angular, Vue, or React, the toolbar should show the framework icon and the popup should list both technologies. On a page that uses the React version fallback, reopen the popup after the lookup finishes and confirm it displays the result immediately. Reload or navigate to trigger a new lookup.

## Project Structure

- `public/` - Toolbar icon sources and PNGs used by the extension
- `src/popup/` - Extension popup UI (displays detection results)
- `docs/design-preview.html` - Standalone Console design preview
- `src/background.ts` - Automatic toolbar detection and React version lookup
- `src/content/detectPage.ts` - Technology detector injected into the active page
- `src/content/readReactVersion.ts` - React version fallback for referenced bundles
- `src/content/readWordPressVersion.ts` - WordPress version fallback using a same-origin RSS feed
- `src/types/` - Detection result types

## Technology Stack

- **Vue 3** - UI framework
- **TypeScript** - Type safety and strict mode
- **Vite** - Build tool
- **CRXJS** - Chrome extension bundler (Manifest v3)
- **Chrome Scripting API** - Top-level page inspection
