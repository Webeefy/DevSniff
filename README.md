# DevSniff

A Chrome extension that detects Vue and Nuxt on the active web page and reports their versions when available.

## What is DevSniff?

Click the DevSniff icon to check the current page for Vue and Nuxt.

## Features

### Currently Supported
- ✅ **Vue 2 & 3** (with version detection)
- ✅ **Nuxt 2, 3 & 4** (with exact version detection when the runtime exposes it)

### Planned Support
- 🔜 React
- 🔜 Angular
- 🔜 Svelte

## How It Works

DevSniff checks the active tab when you open the popup. It looks for mounted framework instances and Nuxt page metadata in the top-level document. If Vue has not mounted yet, DevSniff briefly retries against the same document. Results stay in the popup for that inspection.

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

## Project Structure

- `src/popup/` - Extension popup UI (displays detection results)
- `src/content/detectPage.ts` - Framework detector injected into the active page
- `src/types/` - Detection result types

## Technology Stack

- **Vue 3** - UI framework
- **TypeScript** - Type safety and strict mode
- **Vite** - Build tool
- **CRXJS** - Chrome extension bundler (Manifest v3)
- **Chrome Scripting API** - On-demand inspection of the active tab

## Future Roadmap

- React detection (with version)
- Angular detection (with version)
- Svelte detection (with version)
- Framework configuration details
- Plugin/dependency detection
- Release builds and Chrome Web Store distribution
