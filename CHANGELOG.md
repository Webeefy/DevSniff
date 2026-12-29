# Changelog

## Unreleased

### Extension

- Fixed React version lookup on Next.js pages with minified Webpack bundles, including react.dev.
- Added detection for VitePress, MediaWiki, React Router, Gutenberg, the WordPress Interactivity API and Fathom Analytics.
- Added popup icons for ASP.NET, Microsoft IIS, LiteSpeed and Caddy.
- Improved lettering and animated tab selection in the Settings and landing page demos.
- Switch between four example sites in Settings to preview toolbar icons and scan results with your chosen appearance.
- Updated the browser preview in Settings with three matching window controls that follow the light or dark theme.
- Updated the extension logo and toolbar icons. The toolbar frame now follows the DevSniff or Minimal palette while technology marks retain their colors.
- Added popup settings with a live preview, palette and appearance controls, and a switch for technology icons. Color changes fade smoothly and labels slide as icons appear or disappear. New installations open a welcome page with a toolbar pinning tip.
- Redesigned the popup with technology icons and automatic light and dark themes. The popup now fills the browser window without dark gaps at the corners.
- Highlighted exact versions in green. A dash now indicates an unknown version, with “Version unknown” available on hover.
- Added detection for HubSpot CMS, Emotion, LitElement, and Polymer. DevSniff shows exact Polymer versions when the page exposes them.
- Added Amazon CloudFront and Envoy to Server & Hosting.
- Improved React version lookup on GitHub and sites built with Turbopack.

### Website

- [Website] Added the six new technologies to the detection catalog.
- [Website] Added ASP.NET, Microsoft IIS, LiteSpeed and Caddy to the Server & Hosting catalog.
- [Website] The landing page demo now lets you switch between React, Vue, WordPress and Angular sites.
- [Website + GitHub] Unified the browser frame across the landing page, settings and store screenshots. The README now shows the Field Notes example.
- [Website] Redesigned the landing page with an animated browser demo that adapts to desktop and mobile screens. Visitors can open and close the sample popup from the demo toolbar.
- [Website] Added controls to the demo for comparing the DevSniff and Minimal palettes, switching between light and dark modes, and toggling technology icons.
- [Website] Redesigned the catalog of supported technologies with icons and added the newly supported technologies.
- [Website + GitHub] Linked the Chrome Web Store, Firefox Add-ons, and Microsoft Edge Add-ons listings from the website and README.
- [Website + GitHub] Created a shared social preview image for the DevSniff website and GitHub repository. The website homepage uses it for link previews.

### Development

- [Development] Switched extension builds to WXT. Development commands can launch Brave or Firefox with hot reload. Unpacked production builds are now in `release/chrome-mv3/` and `release/firefox-mv3/`.
- [Development] Separated the popup’s scan lifecycle from its presentation and split page detection into core, supplemental, and analytics scans.
- [Development] Unified the extension, website demo, and design preview around the same Vue popup component.
- [Development] Built an interactive design preview with Vue and Vite to compare popup states, themes, toolbar icons, store screenshots, and promotional artwork. Documented the visual identity in the [design guide](docs/DESIGN.md).
- [Website] Migrated the website to Nuxt static generation with a shared layout for the landing, privacy, and 404 pages.

### GitHub

- [Development + GitHub] Added formatting and lint checks, a pre-commit hook for staged files, and CI builds for Chromium, Firefox, and the website.
- [Website + GitHub] Moved Wrangler installation into the Cloudflare Pages deployment step.

## 1.0.0

DevSniff 1.0.0 is the first public release. If you’ve ever wondered what a website is built with, open DevSniff from your browser toolbar to see what it detects on the page, from the frontend framework to the hosting provider. When DevSniff can identify a technology’s version, it shows that too.

### What you can do

- **Explore the stack.** Identify frameworks like React, Vue, and Angular, CMSs like WordPress, and libraries like jQuery. DevSniff also detects e-commerce platforms, site builders, and analytics tags such as Google Tag Manager and Google Analytics 4.
- **See what the server reveals.** The **Server & Hosting** section shows which response headers point to technologies like nginx, Express, or Cloudflare. It also shows the connection IP when the browser reports it.
- **Recognize common stacks from the toolbar.** The DevSniff icon changes when it detects Angular, Vue, React, or WordPress.

### Try it

- **Chrome, Brave, and Edge.** Extract `crx-devsniff-1.0.0.zip`, enable developer mode on the browser’s extensions page, and load the extracted folder as an unpacked extension.
- **Firefox 153 or later.** Open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, and select `firefox-devsniff-1.0.0.zip`. Firefox removes the temporary add-on when you restart the browser.
