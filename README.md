# DevSniff

A Chrome extension that detects the frontend framework stack used on any website, including framework versions.

## What is DevSniff?

DevSniff is a developer tool that instantly reveals what frontend frameworks power a website. Simply click the extension icon while browsing to see which frameworks are in use. Perfect for developers who want to understand how websites are built or research competitor tech stacks.

## Features

### Currently Supported
- ✅ **Vue 2 & 3** (with version detection)
- ✅ **Nuxt 2, 3 & 4** (with version detection)

### Planned Support
- 🔜 React
- 🔜 Angular
- 🔜 Svelte

## How It Works

DevSniff runs detection scripts on every page you visit. It checks for framework-specific global objects and properties to identify which frameworks are present and extracts version information when available. Results are cached per domain for instant access.

## Installation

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

Once loaded, visit any website and click the DevSniff icon in your toolbar to see the detected frameworks!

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
- `src/content/` - Content scripts (framework detection logic)
  - `src/content/detect/` - Individual framework detection modules
- `src/service-worker/` - Service worker (manages storage)
- `src/utils/` - Utility functions (storage management, domain extraction)

## Technology Stack

- **Vue 3** - UI framework
- **TypeScript** - Type safety and strict mode
- **Vite** - Build tool
- **CRXJS** - Chrome extension bundler (Manifest v3)
- **Chrome Storage API** - Data persistence

## Future Roadmap

- React detection (with version)
- Angular detection (with version)
- Svelte detection (with version)
- Framework configuration details
- Plugin/dependency detection
- Release builds and Chrome Web Store distribution
