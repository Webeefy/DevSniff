# DevSniff design guide

Use this guide and the [interactive preview](design-preview.html) as the visual reference for the website, popup, logos and promotional artwork. The design exploration is complete. Earlier briefs in `docs/tasks/` record alternatives that have since been discarded.

Run `npm run dev:design`. Start with **DevSniff**, **Both**, **Technology icons** enabled and **Mixed** backgrounds. Open artwork at **100%** to inspect actual sizes. The gray review board, comparison switches and zoom dialog are tools for reviewing the designs.

**Implementation status.** The preview uses sample data and runs independently of the extension. The production popup, website, public icons and published artwork may still show the previous design. Verify shipped features in the production code before promising them in public copy.

## Starting the landing page redesign

The visual identity is settled. The page composition, section order, responsive layout and installation button design are open. Use the large promotional tile and the six screenshots as references for typography, contrast and product imagery. Design the page for the browser viewport rather than scaling a fixed promotional canvas.

- Lead with **See what websites run on.** Show a readable example scan and a clear way to install the extension. The sample should make the technology names and exact versions easy to find at a glance.
- Show the changing toolbar icon in browser context. **Know before you click** explains a distinctive feature that a popup screenshot alone cannot convey. Angular, Vue, React and WordPress are the four supported toolbar marks.
- Give both light and dark visitors the same hierarchy. Start with pale green in light mode and forest green in dark mode. A contrasting popup can help the example stand out. The shared link image stays pale green even when the visitor prefers dark mode.
- Preserve the system preference and saved manual override in [ThemeToggle.vue](../site/app/components/ThemeToggle.vue), the shared layout in [default.vue](../site/app/layouts/default.vue), and browser selection and install redirects in [landing.ts](../site/landing.ts) and [stores.ts](../site/stores.ts).
- Keep site work scoped to the website and its assets. Use Nuxt static generation, Vue, SCSS and TypeScript. Reference the preview's SVG geometry and styles without shipping the Vue review board. Check the [privacy page](../site/app/pages/privacy.vue) and [404 page](../site/app/pages/404.vue) when changing shared styles.

## Visual identity

**Logo.** Follow [WindowLogo.vue](../shared/WindowLogo.vue). The rounded browser window has a 16 × 16 viewBox, a 2.75 unit corner radius, two left-aligned lines and a cream page (`#f5f1e4`). Green uses a `#50674d` frame, `#233529` bar and `#c9ef9c` indicators. Use Green for the site, store icons, artwork and DevSniff popup. The Minimal popup uses Neutral. The toolbar frame follows the popup palette and keeps each technology mark in color. Keep the toolbar window fixed while the technology mark changes.

**Color.** Use the [preview stylesheet](design/style.scss) for exact tokens, including borders, grid opacity and muted text. The artwork palette frames the product. The popup has its own surfaces and text colors.

| Surface        | Background | Primary text | Secondary text |
| -------------- | ---------- | ------------ | -------------- |
| Light artwork  | `#e6eddb`  | `#202c22`    | `#405540`      |
| Dark artwork   | `#223229`  | `#f7f6ec`    | `#d4dfd0`      |
| DevSniff Light | `#f9faf5`  | `#1d281e`    | `#526250`      |
| DevSniff Dark  | `#191e1c`  | `#edf2ed`    | `#a4b3a9`      |
| Minimal Light  | `#fafafa`  | `#242424`    | `#555555`      |
| Minimal Dark   | `#222222`  | `#f5f5f5`    | `#bdbdbd`      |

**Type and framing.** Pair bold, tightly spaced system sans headings with monospaced technical copy and scan data. Artwork headlines use weight 760, line height 1.04 and tracking −0.025em. Use a subtle square grid and thin corner marks to frame product imagery. Keep the reading surface clear. Reserve the lime accent for emphasis such as exact versions on dark surfaces.

## Popup reference

The extension, website and preview share [DevSniffPopup.vue](../shared/popup/DevSniffPopup.vue), [PopupSurface.vue](../shared/popup/PopupSurface.vue) and [ResultGroup.vue](../shared/popup/ResultGroup.vue). The popup inherits the host color scheme and accepts a typed scan, palette and icon preference. [SamplePopup.vue](design/SamplePopup.vue) connects the preview to [samples.ts](design/samples.ts).

- Two palettes, **DevSniff** and **Minimal**, each support Light, Dark and System. Both is a preview comparison. Minimal keeps green version accents on neutral surfaces. The separate Monochrome palette was retired.
- Use a 328 px window, 8 px corners and 14 px monospace body text. Keep the brand, domain and truncated URL above the scrolling results. Preserve the full URL on hover.
- Separate groups with small uppercase headings and dashed rules. Align names left and values right. Use a muted dash for an unknown version, muted text during lookup and green for an exact version. Keep header sources and the connection IP legible.
- Technology icons are monochrome, enabled by default and optional in both palettes. The icon-free Minimal artwork demonstrates one configuration.
- Review Results, Long results, Version lookup, Scanning, Empty and Restricted. Use the same sample data across placements so the evidence for each result stays consistent.

## Artwork

[BrowserFrame.vue](../shared/demo/BrowserFrame.vue) supplies the browser window for the website, settings and store screenshots. The three window controls share a single muted color. The interactive demo switches between Forma (React), Objects (Vue), Journal (WordPress) and Metric (Angular). The browser frame follows the host’s light or dark appearance. Each example uses a local illustration or photo, a fictional domain and sample results. Use Sage only for promotional artwork. Keep Field Notes and its popup inside the full frame. For toolbar close-ups, supply just the address and extension slot.

[ArtworkScene.vue](design/ArtworkScene.vue) defines the compositions. [artworks.ts](design/artworks.ts) records sizes and [DesignBoard.vue](design/DesignBoard.vue) sets the order.

The 1280 × 640 site and GitHub link image centers the Green logo, wordmark, headline and “Website technology detector” between two columns of marks. Angular, React and Vue appear on the left. WordPress, Next.js and nginx appear on the right. Check the 320 px card in both chat backgrounds and the centered square crop.

The six 1280 × 800 screenshots alternate backgrounds in Mixed mode. Keep the two palette comparisons separate so all four popup variants remain readable.

| Screenshot                    | Background | Focus                                                 |
| ----------------------------- | ---------- | ----------------------------------------------------- |
| Identify website technologies | Light      | Full dark popup over a sample website                 |
| Know before you click         | Dark       | Four browser toolbar examples                         |
| Find exact versions           | Light      | Dark framework and library results                    |
| Inspect server details        | Dark       | Light results with response headers and connection IP |
| Light or dark?                | Light      | Both DevSniff modes with icons                        |
| Go minimal                    | Dark       | Both Minimal modes without icons                      |

The 440 × 280 tile includes the description. The 1400 × 560 banner pairs the headline with a full dark popup. Chrome and Edge store icons use the Green logo on transparency at 128 × 128 and 300 × 300 respectively. Check each store's current upload requirements when preparing exports.

## Exporting artwork

Use Node.js 24 and run `npm ci` from the repository root. Install FFmpeg on your PATH and set up the Chromium headless shell once per Playwright version.

```sh
npx playwright-core install chromium --only-shell
npm run render:artwork
```

The command starts and closes its own local preview. It captures the five screenshots in the [store listing](chrome-web-store/listing.md), both promo tiles and the social preview at 3×, downsamples with Lanczos and sharpens edges at the final size. Run `npm run render:artwork -- --readme` to export only the [README illustrations](readme/). The exporter captures these scenes at 4× and downsamples them to 1920 × 1200 for the Field Notes overview, 1600 × 600 for the toolbar and 1240 × 1240 for the Forma palette comparison. The three README badges are sharpened from [original PNGs](design/store-badges/) so repeated runs never sharpen an earlier export.

The same command renders the five [Firefox Add-ons screenshots](firefox-addons/screenshots/) in listing order. In the preview, open a screenshot and select **Firefox 4:3** to review the taller layout. The exporter captures that layout at 5120 × 3840 and downsamples it to 2400 × 1800.

Review the PNG diff before committing. The current exports use macOS system fonts and Courier. Other platforms, fonts or FFmpeg versions may change the result. To regenerate extension icons separately, install librsvg and run `node scripts/render-icons.ts`.

## Verification

Run `npm run build:design` after preview changes. For website work run `npm run build:site` and inspect desktop and narrow mobile layouts in both themes. Check heading wraps, keyboard focus, readable product examples, store selection and all install links. Follow the [project verification checklist](../AGENTS.md#verification) for the surfaces you change.
