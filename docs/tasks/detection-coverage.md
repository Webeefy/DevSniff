# Improve detection accuracy and coverage

Open task for `feat/next-release`, based on `feat/redesign` at `921cd36`. Merge individual detector changes into this branch. Keep changes under Unreleased until a version is chosen.

## Verification on 2026-12-29

Checked the production popup in a separate Brave profile on `feat/detection-improvements`. The audit below records the earlier baseline.

| Page                            | Observed together                                                                                                          |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| react.dev                       | React 19.0.0, Next.js 15.1.12 and GA4                                                                                      |
| github.com/vuejs/core           | React 19.3.1 and React Router with no exact version                                                                        |
| vuejs.org                       | Vue 3.5.45, VitePress 2.0.0-alpha.17, Fathom Analytics and Netlify. The Fathom script tag was visible without interaction. |
| wordpress.org                   | WordPress 7.3-alpha-66150, Gutenberg 24.7.0, WordPress Interactivity API, GTM and nginx                                    |
| en.wikipedia.org/wiki/Main_Page | MediaWiki 1.48.0-wmf.9 and jQuery 3.7.1                                                                                    |

A WordPress fixture with lookalike generator names, a partial VitePress bootstrap, an invalid router marker, a Fathom lookalike host, a similarly named plugin and an unrelated module ID returned only WordPress. Conflicting Gutenberg asset versions retained the match with no version. Run `node --test scripts/readReactVersion.test.ts` for the offline React cases.

## Audit on 2026-12-29

I checked the installed DevSniff popup in Brave on five pages and separately inspected public HTML, final response headers and selected linked CSS and JavaScript files without authentication. Browser protections, consent, login state and deployment changes can affect the results. A script reference establishes that the page requests a library. Bundled code alone cannot establish that a feature ran on a particular route. These observations describe individual pages on the audit date.

### [GitHub repository](https://github.com/vuejs/core)

DevSniff reported React 19.3.1. The standalone React asset exports that version. The repository name mentions Vue, which is unrelated to the page runtime.

- The React core bundle assigns `window.__reactRouterVersion="8"`. This gives the major version only. The page links a dedicated Tailwind stylesheet and uses `fetchpriority`.
- The same bundle contains TanStack Router adapters and conditional routing flags. Check for an active router before claiming the route uses it. There was no independent evidence for TanStack Start or Query. Avoid a redundant TanStack row.
- A Datadog monitoring flag appeared in configuration. Active monitoring, GSAP and WebSocket use remain unverified. Recheck GSAP after interaction before changing the existing matcher.
- The response reported `Server: github.com`. A repository page alone is insufficient evidence of [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).

### [Vue](https://vuejs.org/)

DevSniff reported Vue 3.5.45 and Netlify via `X-Nf-Request-Id`. The runtime confirmed the Vue version. The generator declared VitePress 2.0.0-alpha.17, with both `__VP_HASH_MAP__` and `__VP_SITE_DATA__`. The document included `cdn.usefathom.com/script.js` with `data-site` and Open Graph metadata. Vite is a build tool candidate. Require independent evidence before showing it.

### [React](https://react.dev/)

DevSniff reported React with an unknown version, Next.js 15.1.12, GA4 and Vercel via `X-Vercel-Id`. The main chunk confirmed Next.js 15.1.12. The framework chunk exposed React 19.0.0. See the reproduction below.

- The CSS banner identifies Tailwind CSS 3.4.1. The assets include a Webpack runtime and `webpackChunk_N_E`.
- A page chunk contains Algolia configuration, a lazy import of `DocSearchModal` and a DocSearch state check. Check the search UI before and after opening it.
- The page references RSS, Open Graph and a web app manifest. A manifest alone cannot establish offline support or installability.
- The HTML loads `gtag/js?id=G-…`. No separate GTM container was confirmed. Preserve the distinction between the [Google tag](https://developers.google.com/tag-platform/gtagjs) and [Tag Manager](https://developers.google.com/tag-platform/tag-manager/web).

### [WordPress](https://wordpress.org/)

DevSniff reported WordPress 7.3-alpha-66150, GTM and nginx. The generator, GTM bootstrap with a container ID and Server header agree.

- Gutenberg styles under `/wp-content/plugins/gutenberg/` include `ver=24.7.0`. Other assets use hashes. The import map includes `@wordpress/interactivity`.
- Theme assets reference both `wporg-main-2022` and `wporg-parent-2021`. Preserve both slugs without guessing which theme is active.
- RSS, Open Graph and priority hints are present. Preact remains unverified. WordPress alone cannot confirm a specific database such as MySQL. Keep direct PHP detection independent of CMS detection.

### [English Wikipedia](https://en.wikipedia.org/wiki/Main_Page)

DevSniff reported jQuery 3.7.1. The generator declares MediaWiki 1.48.0-wmf.9 and the page loads MediaWiki modules. Open Graph and several Atom alternate links are present. The observed feed type was `application/atom+xml`. Keep RSS separate. Redux, Wikimedia Codex and PHP need independent evidence.

## First fix: recover the React version on react.dev

- [x] Reproduce with a minimal synthetic fixture modeled on `/_next/static/chunks/framework-76ad44d61c11f057.js`. Replaying the public chunk as the fetch response for [readReactVersion](../../src/content/readReactVersion.ts) returned `null` on the audit date. Its Webpack factories use arrow functions and omit the React license comment required by the current pattern.
- [x] Recognize that factory shape. Verify the React element symbol and the same export object's `createElement`, `useState` and `version` within one module. Expect 19.0.0. Reject React DOM alone, exports split across modules and conflicting React versions.
- [x] Retest the existing licensed factory, GitHub standalone export and Turbopack paths. Preserve the document checks, cache, timeout, request and byte limits described in [the earlier task](react-version-and-lit-detection.md). Never execute downloaded code.

## Next detectors

- [x] MediaWiki and VitePress: parse anchored generator names, retain prerelease suffixes and check runtime markers when metadata is missing. Keep Vue visible alongside VitePress.
- [x] React Router: verify the runtime marker. Display a major-only value as partial evidence or leave the exact version unknown. Never manufacture 8.0.0.
- [x] Fathom: match the analytics script host and path with site configuration. Reject plain links and lookalike domains.
- [x] Gutenberg and Interactivity API: check plugin assets and WordPress module markers independently. Validate consistent plugin versions and ignore cache hashes.
- [ ] WordPress themes: show theme slugs from asset paths without implying which theme is active.
- [ ] Tailwind CSS: evaluate accessible stylesheet banners and multiple distinctive CSS properties. Reject isolated utility class names. Handle inaccessible stylesheets gracefully.
- [ ] Algolia DocSearch and Webpack: test live search components and runtime markers respectively. Avoid scanning every bundle or exposing search credentials.

## Further investigation

- [ ] Validate TanStack Router, TanStack Query, Preact, Redux, Codex, Vite and Datadog on independent examples. Sentry, Hotjar, Plausible and Matomo are additional research candidates outside this sample.
- [ ] Consider an optional Web Features group for Open Graph, RSS, Atom, web app manifests, service workers, WebSocket and priority hints. Require direct evidence for each feature.
- [ ] Explore showing the source of each match in the popup, following Server & Hosting. Examples include generator, runtime export, module name and stylesheet. Keep identifiers, tokens and raw configuration out of the UI. Deduplicate results across categories.

## Acceptance checks for each change

- [ ] Record a dated positive case, coexistence with another technology and an unrelated page with similar signals. Include consent and interaction steps for analytics. Verify unknown versions remain unknown when evidence is ambiguous.
- [ ] Update result types, the appropriate injected detector, popup groups, icons, design samples, site catalog, README and changelog as applicable. Keep supplemental checks out of toolbar scans.
- [ ] Run the production checks and reload the unpacked build in Brave. Verify the final popup on the target page, including late initialization and navigation. Check the website and preview whenever shared presentation changes.
