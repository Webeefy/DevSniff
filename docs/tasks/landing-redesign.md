# DevSniff landing page redesign

## Handoff · 2026-12-28

Continue on `feat/landing-redesign`, branched from `docs/design-discussion`. The static design and component refactor are in place. The next website milestone is the interactive browser demo. The production extension still uses its original popup. No deployment or release is part of this checkpoint.

Read [AGENTS.md](../../AGENTS.md) and the [design guide](../DESIGN.md), then review the running site and [interactive preview](../design-preview.html). This handoff supersedes the earlier [landing brief](landing.md) for composition and architecture. The user prefers direct art direction with reasons for design choices. Keep the site compact and review changes in the browser.

## Current page

- [Home](../../site/app/pages/index.vue) renders the hero, one browser demo, the technology catalog and installation links. The shared layout adds the header and footer. Keep a single demonstration of the product.
- The hero centers “See what websites run on.” with six monochrome marks, a faint grid and a browser-specific install action. Keep the period in the headline. The browser peeks into the first viewport. Short laptop screens have tighter spacing to reveal the first version.
- [DemoBrowser](../../site/app/components/demo/DemoBrowser.vue) shows a minimal browser inspired by Arc and Zen. Tabs are vertical on desktop and horizontal on narrow screens. Only Forma is implemented. Its open popup, toolbar and four tab labels are static. The sidebar and toolbar currently use `aria-hidden`.
- [Forma](../../site/app/components/demo/DemoForma.vue) uses a cream background and a local orange lamp photograph in `site/public/forma.webp`. Its [example scan](../../site/app/data/forma.ts) uses a fictional domain and a documentation IP. All examples should stay local. The site does no scanning and collects no results.
- The website follows the system theme with a saved manual override. The demo frame and popup follow the active site theme through the inherited color scheme. The fictional site's artwork keeps its own colors.
- [What it detects](../../site/app/components/TechnologyCatalog.vue) keeps all seven categories visible in two columns on desktop and one on mobile. Each of the 43 existing entries pairs a monochrome mark with its name. Keep the dashed rules. No filters, tabs, counters or extra tagline. **The list has not been audited against the detectors.** The user explicitly deferred that check. The number of entries is not a verified coverage claim.
- “Get DevSniff” lists all three stores. Both section headings omit the final period. Store links and GitHub open in new tabs. Privacy and in-page links stay in the current tab. Desktop browser selection lives in [landing.ts](../../site/landing.ts). Mobile and unknown browsers show all stores.

## Shared popup and icons

- [DevSniffPopup.vue](../../shared/popup/DevSniffPopup.vue) is already used by the landing demo and the [design preview adapter](../design/SamplePopup.vue). It accepts a typed [PopupScan](../../shared/popup/types.ts), a palette via `theme` and an `icons` preference. [PopupSurface](../../shared/popup/PopupSurface.vue) defines the DevSniff and Minimal palettes. [ResultGroup](../../shared/popup/ResultGroup.vue) renders names, versions, pending values, unknown versions and header sources.
- [WindowLogo](../../shared/WindowLogo.vue), [TechnologyIcon](../../shared/TechnologyIcon.vue) and [marks.svg](../../shared/marks.svg) are shared by the website and preview. Use sprite IDs without the `tech-` prefix. Interface icons come from `@lucide/vue`. Store logos remain separate SVG files. Nuxt maps `@ui` to `shared/`.
- **Production integration is a separate follow-up.** [App.vue](../../src/popup/App.vue) still renders its own UI. During the extension redesign, map the live state from [usePageScan](../../src/popup/usePageScan.ts) and [technologyGroups](../../src/popup/technologyGroups.ts) to the shared view. Preserve status messages, async lookups, URL truncation, accessible announcements and scrolling. Keep browser APIs out of shared components. Verify sprite loading, styling and theme support in both extension builds, including the minimum supported Chromium version.

## Next website iteration

1. Keep Forma as the initial view. Add the three remaining small visual fragments and typed sample scans. Only build what visitors can see. Keep typography and spacing consistent while giving each site its own character.
2. Drive the active tab, address, website, toolbar mark and popup data from one selected example. Replace decorative tab labels with keyboard-accessible controls. Make the toolbar icon an accessible popup toggle. Remove `aria-hidden` from interactive ancestors. Keep the icon visible when closed so visitors can understand “Know before you click”.
3. Review both themes and narrow layouts before adding motion. Appearance controls are still undecided. Try a clearly labeled strip attached to the demo before the sidebar. Avoid suggesting that the real browser owns these settings. Only advertise settings supported by the released extension.
4. Add the scroll effect last. Let the browser rise over the hero with a subtle scale change. Keep native scrolling, allow users to skip the demo, preserve access to installation and respect reduced motion. Compare the current initially open popup with opening it during the transition. Prioritize a readable result on short screens.

| Tab     | Toolbar mark | Visual direction                                                 |
| ------- | ------------ | ---------------------------------------------------------------- |
| Forma   | React        | Industrial design studio, cream surfaces and product photography |
| Objects | Vue          | Furniture shop, warm tones and a product grid                    |
| Journal | WordPress    | Architecture magazine, serif type and editorial photography      |
| Metric  | Angular      | Analytics dashboard, charts and cool colors                      |

## Build and verification

- Use Node.js 24 and `npm ci` from the repository root. Start the website with `npm run dev:site` and the design board with `npm run dev:design`. Use the URLs printed by the commands. The last session used port 3017 for the site and 5173 for the board.
- The whole site uses Nuxt 4, Vue 3, TypeScript and SCSS. Keep scoped responsive styles in the component that owns the markup. Global tokens, base rules and typography live in `site/app/assets/styles/`. Keep sample data under `site/app/data/` to avoid Nuxt component name collisions.
- [Nuxt configuration](../../site/nuxt.config.ts) prerenders HTML, renders `PRIVACY.md`, generates a custom 404 and writes Cloudflare Pages redirects from [stores.ts](../../site/stores.ts). Keep SSR enabled during generation. `npm run build:site` type-checks and generates `site/.output/public/`. The [deployment workflow](../../.github/workflows/deploy-site.yml) watches site and shared files on main.
- Run `npm run check` and `npm run build:design` for changes spanning the website and preview. Nuxt's Vite builder currently warns about deprecated `css.devSourcemap`. VS Code workspace settings enable Oxfmt and disable the unused Oxlint integration. ESLint and Stylelint remain active.
- Chrome checks covered desktop and mobile layouts, theme switching and persistence, store selection with simulated browser profiles, external links, Privacy, 404, all six preview states and sprite rendering. The final catalog was checked at 320, 390, 740 and 1280 px. Repeat relevant checks after edits. Before release, verify actual supported browsers, keyboard navigation, popup scrolling, all tab transitions and reduced motion. Verify the social preview image against the approved artwork.

## Later work

Keep Cloudflare Pages for now. Consider GitHub Pages after the repository becomes public, accounting for the existing 302 redirects. A future changelog can be generated from released entries in `CHANGELOG.md`. Public technology profiles, an online detector and voluntary submissions are separate product decisions. Preserve the current privacy policy and local-only detection.
