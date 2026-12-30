# Install DevSniff from source

For a regular installation, use the [browser stores](../README.md). To build the extension yourself, install Node.js 24 and clone the repository.

```bash
git clone https://github.com/Webeefy/DevSniff.git
cd DevSniff
npm ci
```

## Chrome, Brave, and Edge

Use Chromium 106 or later. From the repository root, run `npm run build`.

1. Open `chrome://extensions/` in Chrome, `brave://extensions/` in Brave, or `edge://extensions/` in Edge.
2. Enable **Developer mode** and choose **Load unpacked**.
3. Select the `release/chrome-mv3/` directory.
4. Open a website and click **DevSniff** in the toolbar. Pin it from the extensions menu if you want its icon to stay visible.

## Firefox

Use Firefox 153 or later. From the repository root run `npm run build:firefox` to build `release/firefox-mv3/` and create `release/firefox-devsniff-<version>.zip`.

1. Open `about:debugging#/runtime/this-firefox` in Firefox.
2. Choose **Load Temporary Add-on…** and select `release/firefox-mv3/manifest.json` or the Firefox ZIP from `release/`.
3. Open a website and click **DevSniff** in the toolbar.

The temporary add-on is removed when Firefox restarts.
