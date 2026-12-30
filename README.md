<h1 align="center"><img src="public/logo-128.png" width="40" height="40" align="absmiddle" alt=""> DevSniff</h1>

<p align="center">
  <strong>See what websites run on.</strong><br>
  Spot frameworks in your toolbar. Click to see versions, analytics tags, and hosting details.<br>
  Open source. No telemetry. No ads.
</p>

<p align="center">
  <a href="https://github.com/Webeefy/DevSniff/releases/latest"><img src="https://img.shields.io/github/v/release/Webeefy/DevSniff" alt="Latest release"></a>
  <a href="https://github.com/Webeefy/DevSniff/actions/workflows/ci.yml"><img src="https://github.com/Webeefy/DevSniff/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0-blue" alt="GPL-3.0-only"></a>
</p>

<p align="center"><a href="https://devsniff.webeefy.com/install/chrome"><img src="docs/store-badges/chrome.png" alt="Chrome Web Store" width="158" height="52"></a> <a href="https://devsniff.webeefy.com/install/firefox"><img src="docs/store-badges/firefox.png" alt="Firefox Add-ons" width="158" height="52"></a> <a href="https://devsniff.webeefy.com/install/edge"><img src="docs/store-badges/edge.png" alt="Microsoft Edge Add-ons" width="158" height="52"></a></p>

<p align="center">
  <a href="https://devsniff.webeefy.com/"><strong>Try the interactive demo</strong></a>
</p>

<img src="docs/readme/overview.png" width="1280" alt="DevSniff popup showing Angular and jQuery versions, Express and nginx response headers, and the connection IP">

## Technology detection

Pin DevSniff to spot Angular, Vue, React, or WordPress as you browse. Open the popup to see all matches.

<p align="center"><img src="docs/readme/toolbar.png" width="800" alt="DevSniff toolbar icons for Angular, Vue, React, and WordPress"></p>

- **Frameworks and libraries.** See which versions of React, Next.js, jQuery, and other tools a page exposes.
- **CMS and e-commerce.** Identify WordPress, Shopify, WooCommerce, and popular page builders.
- **Analytics.** Detect tags for Google Analytics, Meta Pixel, Microsoft Clarity, and more.
- **Server and hosting.** See which headers identify servers and CDNs, plus the connection IP your browser reports.

## Supported technologies

| Category         | Technologies                                                                                                                 |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Frameworks       | Vue 2–3, Nuxt 2–4, React, Next.js (Pages Router and App Router), Angular, AngularJS, Astro, SvelteKit, VitePress             |
| Libraries        | jQuery, React Router, Bootstrap, Alpine.js, htmx, GSAP, LitElement, Polymer, Emotion, WordPress Interactivity API            |
| CMS              | WordPress, MediaWiki, Joomla, Drupal, 1C-Bitrix, Ghost, HubSpot CMS                                                          |
| E-commerce       | Shopify, WooCommerce                                                                                                         |
| Page builders    | Elementor, Gutenberg, Wix, Squarespace, Tilda, Webflow                                                                       |
| Analytics        | Google Tag Manager, Google Analytics 4, Yandex.Metrica, Meta Pixel, Microsoft Clarity, Fathom Analytics                      |
| Server & Hosting | Express, PHP, ASP.NET, nginx, Apache, Microsoft IIS, LiteSpeed, Caddy, Envoy, Cloudflare, Vercel, Netlify, Amazon CloudFront |

## Appearance

Choose the DevSniff or Minimal palette, show or hide technology icons, and switch between light, dark, and system mode. Your preferences stay on this device.

<p align="center"><img src="docs/readme/appearance.png" width="620" alt="DevSniff with icons and Minimal without icons, each in light and dark mode"></p>

## Privacy

**Detection runs in your browser.** DevSniff has no telemetry, ads, or external lookup service. It needs site access to update the toolbar as you browse. When you open the popup, it may fetch a script or RSS feed to check a React or WordPress version.

Read [how detection works and why each permission is needed](docs/DETECTION.md) or see the [privacy policy](PRIVACY.md).

## Contributing

[Report a missed detection or request a technology](https://github.com/Webeefy/DevSniff/issues/new/choose). Include a public example page and what you expected to see. Please [report security issues privately](SECURITY.md).

[Install from source](docs/INSTALLATION.md) · [Contribute a detector](CONTRIBUTING.md#add-a-detector) · [Run locally](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

## License

Copyright © 2026 Alexey Romanov. Licensed under [GPL-3.0-only](LICENSE).
