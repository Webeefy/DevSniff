# Contributing to DevSniff

Search [existing issues](https://github.com/Webeefy/DevSniff/issues) before reporting a detection bug or requesting a technology. A public example page and a short explanation of the expected result help us verify a report. [Report security issues privately](SECURITY.md).

## Run locally

DevSniff uses Manifest V3, Vue 3, TypeScript, Vite, and WXT.

Use Node.js 24. After cloning, install dependencies and enable the staged checks:

```bash
npm ci
git config core.hooksPath .githooks
```

```bash
npm run dev           # Launch Chromium with the dev extension and hot reload
npm run dev:firefox   # Launch Firefox with the MV3 dev extension
npm run build         # Type-check, build, and package the Chromium extension
npm run build:firefox # Type-check, build, and package the Firefox extension
npm run dev:site      # Preview the website locally
npm run build:site    # Build the static website into site/.output/public/
npm run format        # Format files with Oxfmt
npm run lint          # Check scripts, Vue templates, and styles
npm run lint:fix      # Apply available ESLint and Stylelint fixes
npm test              # Run automated tests with Node.js
npm run check         # Run formatting, lint, tests, and all three CI builds
```

The pre-commit hook runs check-only commands on staged files. If it reports a problem, fix it and stage the corrected files before committing.

## Browser configuration

To launch Brave or another browser executable, copy [`.env.example`](.env.example) to `.env.local` and set `DEVSNIFF_CHROMIUM_BINARY` or `DEVSNIFF_FIREFOX_BINARY` to its absolute path. Quote paths containing spaces. For Brave, set `DEVSNIFF_BRAVE_MINIMAL=1` to hide promotional features and disable Leo and Brave VPN in the WXT development profile.

After a production build, reload the unpacked extension on the browser’s extensions page before testing.

## Design and artwork

Run `npm run dev:design` to open the [Vue design preview](docs/design/) in a regular browser tab without installing the extension. Use `npm run build:design` to build it into `dist-design/`. See [AGENTS.md](AGENTS.md) for the project layout and verification checklist.

Run `npm run render:artwork` to regenerate the store screenshots, promotional tiles, social preview and README badges. See the [artwork export instructions](docs/DESIGN.md#exporting-artwork) for prerequisites and icon generation.

See [Releasing DevSniff](docs/RELEASING.md) for the GitHub release process and [CHANGELOG.md](CHANGELOG.md) for release notes.

## Add a detector

1. Add the technology to `DevStack` in `src/types/types.ts`.
2. Initialize the result in the relevant detector under `src/content/`. Return `false` for no match, `true` for a match without a known version, or `{ version }` for an exact version.
3. Keep injected functions self-contained. In `detectPage`, keep popup-only checks behind the `toolbarOnly` guard.
4. Add a display entry to `src/popup/technologyGroups.ts` and update the technology list in the README.
5. Check a positive example, a page with another technology present, and an unrelated page with similar signals. Record the date, browser, and observed results in the pull request.

For response headers, start with `src/serverHosting.ts`. Check that redirects and iframes cannot supply the main document’s results.

## Before opening a pull request

- Use a focused branch such as `fix/react-version`. Write code, documentation, and commit messages in English.
- Add a regression test when practical. Run `npm test` for a quick check and `npm run check` for the full CI suite.
- For extension changes, [load the production build](docs/INSTALLATION.md) and verify the affected behavior in the browser. See [manual detection checks](docs/TESTING.md) and the [verification checklist](AGENTS.md#verification).
- For visual changes, review the [design guide](docs/DESIGN.md) and run `npm run dev:design`. Include screenshots with private data removed.
- Record user-facing extension changes under Unreleased in [CHANGELOG.md](CHANGELOG.md).
