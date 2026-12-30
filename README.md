# DevSniff

DevSniff is a browser extension for Chrome, Brave, Edge, and Firefox. Pin it to spot Angular, Vue, React, or WordPress as you browse. Click the toolbar icon to see the page’s frameworks, libraries, CMS, analytics tags, and hosting details.

[Try the interactive demo](https://devsniff.webeefy.com/) · [Browse issues](https://github.com/Webeefy/DevSniff/issues) · [Privacy policy](PRIVACY.md)

<p><a href="https://devsniff.webeefy.com/install/chrome"><img src="docs/store-badges/chrome.png" alt="Chrome Web Store" width="158" height="52"></a> <a href="https://devsniff.webeefy.com/install/firefox"><img src="docs/store-badges/firefox.png" alt="Firefox Add-ons" width="158" height="52"></a> <a href="https://devsniff.webeefy.com/install/edge"><img src="docs/store-badges/edge.png" alt="Microsoft Edge Add-ons" width="158" height="52"></a></p>

![DevSniff popup showing Angular and jQuery versions, Express and nginx response headers, and the connection IP](docs/chrome-web-store/screenshots/01-overview.png)

## What DevSniff detects

| Category         | Technologies                                                                                                                 |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Frameworks       | Vue 2–3, Nuxt 2–4, React, Next.js (Pages Router and App Router), Angular, AngularJS, Astro, SvelteKit, VitePress             |
| Libraries        | jQuery, React Router, Bootstrap, Alpine.js, htmx, GSAP, LitElement, Polymer, Emotion, WordPress Interactivity API            |
| CMS              | WordPress, MediaWiki, Joomla, Drupal, 1C-Bitrix, Ghost, HubSpot CMS                                                          |
| E-commerce       | Shopify, WooCommerce                                                                                                         |
| Page builders    | Elementor, Gutenberg, Wix, Squarespace, Tilda, Webflow                                                                       |
| Analytics        | Google Tag Manager, Google Analytics 4, Yandex.Metrica, Meta Pixel, Microsoft Clarity, Fathom Analytics                      |
| Server & Hosting | Express, PHP, ASP.NET, nginx, Apache, Microsoft IIS, LiteSpeed, Caddy, Envoy, Cloudflare, Vercel, Netlify, Amazon CloudFront |

## Reading the results

- **Toolbar.** If the page uses several supported technologies, the icon prioritizes Angular, then Vue, React, and WordPress. Open the popup to see all matches.
- **Versions.** Exact versions appear in green. A dash (—) means DevSniff detected the technology but couldn’t determine its version. Hover over the dash to see “Version unknown”.
- **Server & Hosting.** Each match lists the response headers behind it, such as `X-Powered-By` for Express or `CF-Ray` for Cloudflare. If you installed DevSniff with the page already open, reload it to capture the response.
- **Connection IP.** When available, this is the remote address reported by the browser. It may belong to a CDN or reverse proxy. A local VPN proxy can appear as `127.0.0.1` or `::1`.

Use the gear in the popup to preview the [DevSniff and Minimal palettes](docs/chrome-web-store/screenshots/05-themes.png), choose system, light, or dark mode, and show or hide technology icons. Settings save automatically on this device. The toolbar frame follows the palette, and its technology marks stay in color.

## How detection works

Detection runs in your browser. DevSniff has no telemetry, ads, or external lookup service.

- **As you browse**, DevSniff checks the top-level HTTP or HTTPS page to update the toolbar icon. It reads the main document’s response headers and connection IP when available and keeps the results in browser session storage.
- **When you open the popup**, DevSniff inspects runtime objects, HTML metadata, and asset references. It rescans for up to 1.2 seconds to catch late initialization. Analytics results depend on which tags load with your consent and browser settings.
- **If a version is missing**, DevSniff may request a referenced React or Next.js script or a WordPress RSS feed from the current site. On GitHub it may also request a public React script from GitHub’s asset CDN without credentials. It reads these responses as text and never executes the downloaded code.

Changes to the URL fragment keep popup results and version lookups active. The toolbar rescans after the fragment stops changing. Browsers restrict extension access to internal pages and some protected sites.

See the [privacy policy](PRIVACY.md) for details about requests and storage.

### Browser permissions

| Permission                                  | Purpose                                                                                                                  |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `activeTab`                                 | Grant temporary access to the active page when you click the extension icon.                                             |
| `scripting`                                 | Run the bundled toolbar and popup detectors and check React and WordPress versions.                                      |
| HTTP and HTTPS site access, `webNavigation` | Inspect pages after navigation, update the toolbar icon, and associate response headers with the loaded document.        |
| `webRequest`                                | Read the main-document response headers and remote IP for Server & Hosting.                                              |
| `storage`                                   | Save preferences locally and cache toolbar marks, React version lookups and Server & Hosting results in session storage. |

## Development

DevSniff uses Manifest V3, Vue 3, TypeScript, Vite, and WXT.

Use Node.js 24. After cloning, install dependencies and enable the staged checks:

```bash
npm ci
git config core.hooksPath .githooks
```

```bash
npm run dev         # Launch Chromium with the dev extension and hot reload
npm run dev:firefox # Launch Firefox with the MV3 dev extension
npm run build       # Type-check, build, and package the Chromium extension
npm run dev:site    # Preview the website locally
npm run build:site  # Build the static website into site/.output/public/
npm run format      # Format files with Oxfmt
npm run lint        # Check scripts, Vue templates, and styles
npm run lint:fix    # Apply available ESLint and Stylelint fixes
npm test            # Run automated tests with Node.js
npm run check       # Run formatting, lint, tests, and all three CI builds
```

The pre-commit hook runs check-only commands on staged files. If it reports a problem, fix it and stage the corrected files before committing.

To launch Brave or another browser executable, copy [`.env.example`](.env.example) to `.env.local` and set `DEVSNIFF_CHROMIUM_BINARY` or `DEVSNIFF_FIREFOX_BINARY` to its absolute path. Quote paths containing spaces. For Brave, set `DEVSNIFF_BRAVE_MINIMAL=1` to hide promotional features and disable Leo and Brave VPN in the WXT development profile.

After a production build, reload the unpacked extension on the browser’s extensions page before testing. Run `npm run dev:design` to open the [Vue design preview](docs/design/) in a regular browser tab without installing the extension. Use `npm run build:design` to build it into `dist-design/`. See [AGENTS.md](AGENTS.md) for the project layout and verification checklist.

Run `npm run render:artwork` to regenerate the store screenshots, promotional tiles, social preview and README badges. See the [artwork export instructions](docs/DESIGN.md#exporting-artwork) for prerequisites and icon generation.

See [Releasing DevSniff](docs/RELEASING.md) for the GitHub release process and [CHANGELOG.md](CHANGELOG.md) for release notes.

<details>
<summary>Manual detection checks</summary>

| Scenario                                                                                 | Expected result                                                                                   |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Angular app with an `ng-version` host attribute                                          | Angular with the version from the attribute                                                       |
| Angular Material app or an Angular app with a PrimeNG button                             | Angular                                                                                           |
| Static page without Angular                                                              | No Angular result                                                                                 |
| Astro page with generator metadata                                                       | Astro with an exact version                                                                       |
| Astro page with interactive islands, no generator metadata, and a preloaded React module | Astro with a dash for the unknown version and React with the version from the module              |
| Next.js app                                                                              | React and Next.js, with their versions when available. No Astro result.                           |
| WordPress page exposing core assets and platform signals                                 | WordPress, with a version if the page exposes it                                                  |
| WordPress page exposing theme files, core CSS, and an RSS feed                           | WordPress with a version from the feed if the generator includes it                               |
| Main document with `X-Powered-By: Express`, `Server: nginx`, and `CF-Ray`                | Express, nginx, and Cloudflare with their respective header names                                 |
| [JSONPlaceholder](https://jsonplaceholder.typicode.com/)                                 | Express from `X-Powered-By` and Cloudflare from `CF-Ray` (observed in Brave on November 26, 2026) |
| Only a redirect response or an iframe exposes one of those headers                       | No header match from the redirect or iframe                                                       |
| Main document served from a public IP                                                    | Connection IP appears when the browser reports it.                                                |
| Main document served on localhost                                                        | Connection IP can be a loopback address.                                                          |
| A page changes its URL fragment continuously with `location.replace()`                   | The popup shows the current URL and completes detection and version lookups                       |

Check the toolbar on Angular, Vue, React, and WordPress pages and on a page where none of them is present. If WordPress and one of these frameworks coexist, the popup should show both and the toolbar should use the framework icon. To verify the React version cache, reopen the popup after the lookup finishes, then reload or navigate to trigger a fresh lookup.

</details>

## Install from source

The default build targets Chromium-based browsers with extension APIs equivalent to Chromium 106 or later. Use Node.js 24 to install dependencies and build DevSniff.

```bash
git clone https://github.com/Webeefy/DevSniff.git
cd DevSniff
npm ci
npm run build
```

1. Open `chrome://extensions/` in Chrome, `brave://extensions/` in Brave, or `edge://extensions/` in Edge.
2. Enable **Developer mode** and choose **Load unpacked**.
3. Select the `release/chrome-mv3/` directory.
4. Open a website and click **DevSniff** in the toolbar. Pin it from the extensions menu if you want its icon to stay visible.

### Firefox

Use Firefox 153 or later. From the repository root run `npm run build:firefox` to build `release/firefox-mv3/` and create `release/firefox-devsniff-<version>.zip`.

1. Open `about:debugging#/runtime/this-firefox` in Firefox.
2. Choose **Load Temporary Add-on…** and select `release/firefox-mv3/manifest.json` or the Firefox ZIP from `release/`.
3. Open a website and click **DevSniff** in the toolbar.

The temporary add-on is removed when Firefox restarts.

## Contributing

[Report a detection bug or request a new detector](https://github.com/Webeefy/DevSniff/issues/new/choose). See the [contribution guide](CONTRIBUTING.md) for development and testing instructions.

Please [report security issues privately](SECURITY.md).

## License

Copyright © 2026 Alexey Romanov.

DevSniff is licensed under the [GNU General Public License, version 3](LICENSE) (GPL-3.0-only).
