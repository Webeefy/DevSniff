# Changelog

## Unreleased

- [Extension] Updated the popup to match the website demo with technology icons and automatic light and dark themes.

- [Extension] Added HubSpot CMS and Emotion detection, plus Amazon CloudFront and Envoy in Server & Hosting.

- [Extension] Added Polymer detection and exact versions when exposed by the page.
- [Extension] Added LitElement detection and improved exact React version lookup for Turbopack builds and GitHub.
- [Website + GitHub] Linked the Chrome Web Store, Firefox Add-ons, and Microsoft Edge Add-ons listings from the website and README.
- [Website + GitHub] Created a shared social preview image for the DevSniff website and GitHub repository. The website homepage uses it for link previews.
- [Development] Switched extension builds to WXT. Development commands can launch Brave or Firefox with hot reload. Unpacked production builds are now in `release/chrome-mv3/` and `release/firefox-mv3/`.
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
