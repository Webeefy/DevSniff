# Contributing to DevSniff

Search [existing issues](https://github.com/Webeefy/devSniff/issues) before reporting a detection bug or requesting a technology. A public example page and a short explanation of the expected result help us verify a report. [Report security issues privately](SECURITY.md).

## Run locally

Use Node.js 24. From your checkout, run these commands to install dependencies, enable the pre-commit hook, and launch Chromium.

```sh
npm ci
git config core.hooksPath .githooks
npm run dev
```

Use `npm run dev:firefox` for Firefox or `npm run dev:site` for the website. See [Development](README.md#development) for browser configuration.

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
- For extension changes, [load the production build](README.md#install-from-source) and verify the affected behavior in the browser. See [AGENTS.md](AGENTS.md#verification) for the manual checks.
- For visual changes, review the [design guide](docs/DESIGN.md) and run `npm run dev:design`. Include screenshots with private data removed.
- Record user-facing extension changes under Unreleased in [CHANGELOG.md](CHANGELOG.md).
