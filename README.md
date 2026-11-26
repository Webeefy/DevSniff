# DevSniff

DevSniff is a browser extension that identifies the frameworks, CMSs, libraries, and analytics tags running on the page you’re viewing. Open the popup to see what it found and which versions it could identify.

<img src="docs/devsniff-popup.png" alt="DevSniff example scan of example.org/catalog showing Vue 3.5.46, Nuxt 4.1.0, and Google Tag Manager with an unknown version" width="328">

## Install from source

The default build targets Chromium-based browsers with extension APIs equivalent to Chromium 106 or later. Building requires Node.js `^20.19.0` or `>=22.12.0`.

```bash
git clone https://github.com/LekcRg/devSniff.git
cd devSniff
npm ci
npm run build
```

1. Open your browser’s extensions page.
2. Enable **Developer mode** and choose **Load unpacked**.
3. Select the `dist/` directory.
4. Open a website and click **DevSniff** in the toolbar. Pin it from the extensions menu if you want its icon to stay visible.

### Firefox

Use Firefox 153 or later. From the repository root run `npm run build:firefox` to build `dist-firefox/` and create `release/firefox-devsniff-<version>.zip`.

1. Open `about:debugging#/runtime/this-firefox` in Firefox.
2. Choose **Load Temporary Add-on…** and select `dist-firefox/manifest.json` or the Firefox ZIP from `release/`.
3. Open a website and click **DevSniff** in the toolbar.

The temporary add-on is removed when Firefox restarts.

## What DevSniff detects

| Category | Technologies |
| --- | --- |
| Frameworks | Vue 2–3, Nuxt 2–4, React, Next.js (Pages Router and App Router), Angular, AngularJS, Astro, SvelteKit |
| Libraries | jQuery, Bootstrap, Alpine.js, htmx, GSAP |
| CMS | WordPress, Joomla, Drupal, 1C-Bitrix, Ghost |
| E-commerce | Shopify, WooCommerce |
| Page builders | Elementor, Wix, Squarespace, Tilda, Webflow |
| Analytics | Google Tag Manager, Google Analytics 4, Yandex.Metrica, Meta Pixel, Microsoft Clarity |

The toolbar icon can identify Angular, Vue, React, or WordPress at a glance. When more than one of them is present, the icon follows that priority order. The popup can show multiple technologies on the same page.

## How detection works

DevSniff inspects the top-level HTTP or HTTPS page for runtime objects, HTML metadata, and asset references. The popup rescans for up to 1.2 seconds to catch technologies that initialize after the first scan. Browsers restrict extension access to internal pages and some protected sites.

The popup shows **Version unknown** when it can identify a technology but can’t determine its exact version. To check for a React version, DevSniff can read a same-origin Next.js webpack chunk or preloaded React module that the page references. To check for a WordPress version, it can read the generator metadata in a same-origin RSS feed. Analytics results depend on the resources and tag configuration the page exposes, which can vary with consent and browser settings.

### Browser permissions

| Permission | Purpose |
| --- | --- |
| `activeTab`, `scripting` | Inspect the active page when you open the popup. |
| HTTP and HTTPS site access, `webNavigation` | Update the toolbar icon after navigation, including navigation within the same page. |
| `storage` | Cache React version lookups for the current page in browser session storage. |

## Development

DevSniff uses Manifest V3, Vue 3, TypeScript, Vite, and CRXJS.

```bash
npm run dev    # Start the Vite development server with hot reload
npm run build  # Type-check, build dist/, and create a ZIP in release/
```

After a production build, reload the unpacked extension on the browser’s extensions page before testing. The [design preview](docs/design-preview.html) shows sample popup states. See [AGENTS.md](AGENTS.md) for the project layout and verification checklist.

<details>
<summary>Manual detection checks</summary>

| Scenario | Expected result |
| --- | --- |
| Angular app with an `ng-version` host attribute | Angular with the version from the attribute |
| Angular Material app or an Angular app with a PrimeNG button | Angular |
| Static page without Angular | No Angular result |
| Astro page with generator metadata | Astro with an exact version |
| Astro page with interactive islands, no generator metadata, and a preloaded React module | Astro with **Version unknown** and React with the version from the module |
| Next.js app | React and Next.js, with their versions when available. No Astro result. |
| WordPress page exposing core assets and platform signals | WordPress, with a version if the page exposes it |
| WordPress page exposing theme files, core CSS, and an RSS feed | WordPress with a version from the feed if the generator includes it |

Check the toolbar on Angular, Vue, React, and WordPress pages and on a page where none of them is present. If WordPress and one of these frameworks coexist, the popup should show both and the toolbar should use the framework icon. To verify the React version cache, reopen the popup after the lookup finishes, then reload or navigate to trigger a fresh lookup.

</details>

## License

[GNU General Public License v3](LICENSE).
