# DevSniff development discussion

This file records the agreed development conventions, tooling, and direction for the DevSniff site and design preview. The design review is paused. The tooling branch will implement the development conventions and checks. The Vue preview, public demo, and website lookup are follow-up work.

## Branch for the tooling work

`docs/design-discussion` is published and contains three commits beyond `main`. Its changes are confined to the design preview and the design discussion. Start the tooling work from `main` on `chore/development-tooling`. Once it lands, merge `main` into the published design branch and address any formatter changes to the draft there.

Merging the design branch into `main` now would put the current draft on the default branch. Branching the tooling work from the design branch would bring the same draft into the tooling PR. That makes sense only if we want to review the design and tooling together. The tooling can be reviewed independently today.

## Development conventions

| Area                                                       | Agreed default                                                                                                                                                                                                                                                                |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Popup and interactive design preview                       | Vue 3 single-file components using `<script setup lang="ts">`. Use modules for logic that can be shared or tested independently.                                                                                                                                              |
| Extension logic, website behavior, and build configuration | TypeScript. Keep the existing Node `.mjs` scripts where that entry point is simpler.                                                                                                                                                                                          |
| First-party styles                                         | SCSS for stylesheets and Vue style blocks. Prefer CSS custom properties for design tokens and component values. Use Sass variables only when a value must be available at build time, such as a breakpoint in a media query. Keep plain CSS where a tool or asset expects it. |
| Website and artwork                                        | Static HTML for public content and simple artwork templates. Use Vue where state or reusable UI warrants it.                                                                                                                                                                  |

During the tooling work, put the durable rules and everyday commands in [AGENTS.md](../../AGENTS.md), with onboarding steps discoverable from the README. Keep this file as the record of decisions. Preserve the rule that functions passed to `executeScript()` must be self-contained. Their imports and helpers need particular care during cleanup.

## Formatting and linting

- Use Oxfmt for formatting, ESLint for scripts and Vue templates, and Stylelint for styles. Oxlint is a faster lint engine with ESLint rule and plugin compatibility. Its current Vue support covers scripts, while template linting still needs ESLint. Revisit the split if script lint becomes slow enough to justify running two engines. [Oxlint framework compatibility](https://oxc.rs/compatibility)
- Adapt the rules to DevSniff. Defer property ordering until we agree it improves reviews. Include the DevSniff site, scripts, configs, and Vue code in the relevant tools. Cover embedded preview styles if the current HTML preview comes onto the tooling branch later.
- Put the baseline formatting in a dedicated commit. Run the write commands twice to check that the second pass leaves the same output, then run production builds.

## CI and pre-commit

Expose `npm run format`, `npm run format:check`, `npm run lint`, `npm run lint:fix`, and `npm run check`. Keep the existing npm lockfile and Node 24 CI convention. Add a dedicated CI workflow for PRs and pushes to `main` with `npm ci`, check-only formatting and linting, and production builds for Chromium, Firefox, and the website. Give each check its own step so failures are easy to locate. Keep deployment and draft releases in their existing workflows.

Add the hook alongside the linters. Run Oxfmt in check mode, ESLint for staged scripts and Vue files, and Stylelint for staged styles and Vue style blocks. Use a tracked hook and one-time `core.hooksPath` setup. Use `lint-staged` to run check-only commands from the existing dependencies and leave full builds and type checks to CI. Verify the hook with a partially staged file and a commit containing no matching files.

## Dependency updates and extension tooling

`npm outdated` found updates within our current ranges for Vite, Vue, the Vue plugin, `vue-tsc`, Sass Embedded, and the Chrome and Node types. TypeScript and Sass Embedded also have newer major versions. Keep those separate from the routine updates so any regressions are easier to trace.

The audit dry run proposes updating `immutable` from 5.1.5 to 5.2.1 within Sass Embedded's existing range. The HTML parser dependencies need separate attention. CRXJS brings in `css-what` and `domutils` through `node-html-parser` and `css-select`. The Stylelint setup also reaches `domutils` independently through `postcss-html` and `htmlparser2`. The registry still lists CRXJS 3.0.0 as current. npm's proposed major change for that chain is a downgrade to CRXJS 2.3.0, which we would evaluate as a separate compatibility change. Replacing CRXJS would still leave the Stylelint chain to review. [CRXJS versions](https://www.npmjs.com/package/@crxjs/vite-plugin?activeTab=versions)

WXT is the candidate if we want a better development workflow. It supports Vue, can launch a browser with the extension loaded, and handles browser-specific builds and ZIPs. DevSniff currently has two extension entry points, the popup and background, so the build migration is small in scope. The behavior to verify is more substantial: Firefox MV3 and the existing Gecko ID, permissions and minimum versions, startup event listeners, serialized functions passed to `executeScript()`, and release artifact names. Compare the audit of a WXT prototype as well. A switch is worth considering if automatic dev reload and browser-specific builds improve everyday work enough to justify those checks. [Migrating to WXT](https://wxt.dev/guide/resources/migrate.html#crxjs) · [WXT browser targets](https://wxt.dev/guide/essentials/target-different-browsers.html)

The WXT trial uses the Vue module and environment variables for browser selection. Its development commands opened Brave and Firefox. Both Manifest V3 production packages retain the permissions, minimum browser versions, and Firefox ID from the CRXJS builds. CI builds and the existing release ZIP names still work. The production package installed as a temporary Firefox add-on with the existing ID. A local Brave smoke test verified an Angular version, an Express header, the loopback IP, and scan behavior across fragment changes, new documents, and a restricted page. In the trial, `npm audit` reported 21 affected dependency entries (3 moderate and 18 high), compared with 11 before. The automatic browser runner `web-ext` adds several affected dependencies, and WXT and Stylelint both still reach affected HTML parser dependencies. Review this trade-off before merging the trial.

## Vue design preview

The [current preview](../design-preview.html) has enough state to benefit from Vue. Its embedded script handles palette, appearance, technology icons, popup states, artwork selection, and zoom. Move those controls and the sample popup into Vue when design work resumes. Keep fixed artwork markup simple and keep typed sample scans in one place. Give the preview a Vite entry point so it can be opened locally without loading the extension.

Keep the draft mockup independent while we are comparing designs. Once we settle on the new popup, extract a presentation component that accepts rendered results and status as props. Then the extension can supply real results and the preview can supply fixtures. That also gives store screenshots and README artwork the same source. Keep browser APIs in the extension entry point and verify that the preview works in an ordinary website tab.

## Landing page and a future public demo

Keep the current static Vite site for now. It already shares the header, footer, theme setup, and stylesheet at build time, and turns [PRIVACY.md](../../PRIVACY.md) into HTML. Add a changelog page from [CHANGELOG.md](../../CHANGELOG.md) using the same build-time pattern.

The key website requirement is that public content arrives in the initial HTML. Keep the landing, changelog, and any technology descriptions readable before scripts run. A filter over those descriptions can use TypeScript or a small Vue component. A checker that accepts a URL is a different feature and already has a prototype on `feat/website-technology-checker`. Both can use the static site shell. [Google Search guidance on JavaScript and prerendering](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)

Revisit Astro when we have a larger set of content pages or when maintaining multiple layouts in `vite.site.config.ts` starts taking real work. Astro can produce static HTML and load Vue for individual interactive sections. A changelog and one interactive page fit the current build. [Astro framework components](https://docs.astro.build/en/guides/framework-components/)

A public `/demo/` would let visitors try the popup before installing. Start with a couple of representative scans and clearly label their results as examples. Link it from the landing page near the popup screenshot once the design is settled. The internal review page can keep palette experiments, artboard sizing, and capture controls. Both pages could reuse the approved popup component.

## Website lookup by URL

The goal is to enter a link and get results resembling the popup. Running a server-side browser is outside the current budget. The extension sees the live document after scripts run, along with signals available in the user's browser session. A lookup can reuse the result presentation and some detection rules while showing where the results came from.

| Approach                        | What visitors get                                                                                                                                                         | Cost and limits                                                                                                                            |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| On-demand HTML and header check | Fresh matches from the response, such as generator tags, script URLs, and recognized headers. The existing prototype already shares static signatures with the extension. | No browser runtime. Client-side signals can be missing. Describe a lack of matches as a limited scan result.                               |
| Lookup of contributed scans     | Technologies actually observed by the extension on a site, with an observation date.                                                                                      | No live scan for a lookup. It needs storage and enough contributions for coverage. A result can be stale or vary by page on the same host. |

Evaluate the existing HTML checker first. Compare it with the extension on a small set of public pages and record which technologies and versions each one finds. Use that comparison to decide whether the static scan is useful on its own. A future lookup could display saved observations and offer a fresh HTML check when no recent observation is available.

Any trial of contributions will start with a manual “Share this scan” button after a scan, with a preview of the payload before sending. Start with the public hostname and detected technology names, record the observation time on receipt, and add exact versions only if they provide enough value. Exclude the full URL, page content, raw headers, and the site's reported connection IP. Show the observation date and give public entries an expiry. Treat a submission as a reported observation, since a single contribution can be wrong or forged. Revisit optional automatic sharing only if the manual trial shows value and we can explain its scope clearly. Update the [Privacy page source](../../PRIVACY.md) and store disclosures before shipping any sharing feature. The current policy says scans stay local.

## Verification and sample scans

- Add a small shared set of sample scans for normal results, version lookup, scanning, empty results, and restricted pages. Use them for preview and screenshot verification before considering a larger browser test suite.
- Document `npm run check` as the local entry point for the CI checks and record the expected Node version.
