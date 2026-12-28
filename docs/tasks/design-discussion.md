# DevSniff design discussion

> Historical design notes. Follow the [DevSniff design guide](../DESIGN.md) for current decisions and implementation guidance.

Run `npm run dev:design` to review the [Vue mockup](../design/) for the [design concept task](design-concept.md). These changes apply to the preview. The extension and landing page remain unchanged.

## Where to resume

Continue on `docs/design-discussion`. Run `npm run dev:design` and use the **Logos**, **Popup & links**, **Screenshots** and **Store artwork** navigation links. Click an artwork to inspect it at 100% or fit it to the window.

- **Selected design.** Use the rounded browser window with a 2.75 px radius and two left-aligned lines. Keep the light green promotional background. The popup palette and logo color can still be compared independently.
- **Default popup theme.** DevSniff pairs Green in light mode with Deep graphite in dark mode. The dark header and body share a cool green undertone. The dark DevSniff wordmark uses the same lime accent as the version numbers. The first three screenshots use the dark variant. Minimal uses neutral surfaces and green versions. Monochrome uses neutral surfaces, version text and popup logos.
- **Logo color.** The selector applies to artwork and both color themes. Monochrome always uses a neutral popup logo. Green is preferred on the link preview. Decide later whether the logo should follow the palette or vary by placement.
- **Production scope.** The preview uses sample data. The live popup, toolbar SVGs and PNGs, website and published store assets have not changed. Before shipping the logo, follow the icon generation and verification instructions in [AGENTS.md](../../AGENTS.md).

## Preview implementation

- [DesignBoard.vue](../design/DesignBoard.vue) owns the review controls and zoom dialog. [ArtworkPreview.vue](../design/ArtworkPreview.vue) and [fit.ts](../design/fit.ts) scale the previews using the dimensions in [artworks.ts](../design/artworks.ts).
- [SamplePopup.vue](../design/SamplePopup.vue) and [ResultGroup.vue](../design/ResultGroup.vue) render the typed [sample scans](../design/samples.ts). The six examples cover results, a long scrolling list, version lookup, scanning, empty results and restricted pages.
- [WindowLogo.vue](../design/WindowLogo.vue) draws the shared SVG. [LogoReview.vue](../design/LogoReview.vue) shows both colors at 16, 32 and 80 px. [logos.ts](../design/logos.ts) holds the logo color selection.
- [ArtworkScene.vue](../design/ArtworkScene.vue) and [style.scss](../design/style.scss) define the compositions. The link card and square crop render the same wide artwork. Both shows paired popups with a shared sample state. System follows the preferred color scheme. Light and Dark isolate a single popup. The fourth screenshot compares both modes independently of the theme and appearance controls.

## Popup review on 2026-12-28

- [x] Keep DevSniff, Minimal and Monochrome in both light and dark modes. Retire the separate Green header, Soft green, Green and Neutral + amber options.
- [x] Preview System, Light and Dark independently of the theme. Keep Both as the default for side-by-side review.
- [x] Keep the 328 px popup, monospace type, dashed dividers and right-aligned values. Reduce the prominence of the domain and category labels, and add two pixels of vertical space per row.
- [x] Keep monochrome technology icons enabled by default. Use a package outline when a logo is missing. The checkbox remains available for comparison.
- [x] Omit repeated “Detected” labels. Use a muted dash with a “Version unknown” tooltip for missing versions. Keep the pending lookup explicit.
- [ ] **Accent presets and browser colors.** Discuss whether DevSniff should offer several accent presets and whether browser or system colors should be an optional accent source. Treat light and dark mode as a separate choice from the accent. CSS can follow the preferred light or dark scheme and expose a system accent where supported. The system accent may differ from the Chrome toolbar color. Chrome's public extension API reference provides no documented getter for the active toolbar color. Firefox exposes extension-supplied theme colors through `theme.getCurrent()` and can return an empty result. Keep any browser-color option open for a feasibility check and discuss a fixed fallback. [CSS dark mode](https://developer.chrome.com/docs/modern-web-guidance/guides/visual-design/dark-mode) · [CSS system colors](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/system-color) · [Chrome extension API reference](https://developer.chrome.com/docs/extensions/reference/api) · [Firefox theme API](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/theme/getCurrent)

## Browser window icon

- [x] Choose **Rounded + Lines** with a radius of 2.75 on a 16 × 16 grid after comparing 2, 2.75 and 3.5. Keep the smooth controls and rounded line ends. Both lines start at the same left edge as the first circle.
- [x] Keep Neutral and Green, with Green selected for the header review. Green carries over the lime indicators. The color selection updates the wordmark, sample popup, artwork and technology frames together.
- [x] Preserve the key behavior of the toolbar icon. The lines represent a page and give way to a technology mark inside the same window. The preview reuses the inner artwork from Angular, Vue, React and WordPress. The browser screenshot pairs Angular results with the Angular toolbar icon.
- [x] Retire the other frame and symbol experiments from the controls. The terminal looked like a terminal app, code brackets felt generic, and the paw and dog referred to the name more clearly than the product function. Keep the artwork free of extra pixel decorations.

## Artwork background comparison

- [x] Compare Light green, Dark green and Mixed across the artwork previews. Use the artwork background control independently of the popup palette.
- [x] Use **Light green** (`#E6EDDB`) across all promotional artwork. Keep Dark green and Mixed available for comparison in the preview. The graphite panels stand out in the screenshots and wide banner. In Mixed, the dark second screenshot draws attention away from the rest of the series. Dark green makes the 320 px link card stand out on white, but the popup edges are harder to distinguish in the detail shots.

## Link preview and promotion

- [x] Loosen headline spacing and keep “See what websites run on.” The original centered crop cut through both the headline and popup. The new link image keeps the logo, headline and description inside the center square. Technology marks flank the copy at full width. The wide store banner retains the popup on the right.
- [x] Check the full banner, 320 px card and centered square crop. The description is small in the card, so keep the headline self-contained.
- [x] Compare the three link weights at 1280 × 640, at 320 px and in the centered crop. The table records the comparison at full size in pixels. The original technology paths and the two lines in the DevSniff logo stay unchanged.

  | Weight   | DevSniff logo | Technology frame border |                   Inner padding |
  | -------- | ------------: | ----------------------: | ------------------------------: |
  | Original |            72 |                       2 |                              20 |
  | Balanced |            84 |                       4 | 14, or 10 for React and Express |
  | Bold     |            96 |                       6 |                              10 |

- [x] Use Balanced for all link previews and remove the weight picker. Balanced gives React and Express more space and contrast at card size. The darker frames in Bold compete with the headline.
- [ ] Compare the two 440 × 280 tiles with and without “Website technology detector”. [Chrome promo artwork guidance](https://developer.chrome.com/docs/webstore/images#promotional-images)

## Screenshots and exports

- [x] Keep the grid outside the browser. Repeating it inside blurred the boundary between the artwork and the sample site. Replace the empty placeholders with an illustrated article.
- [x] Split the near-identical screenshots into three 1280 × 800 compositions. Show the complete scan in a browser, zoom into framework and library versions, then feature server headers and the connection IP.
- [x] Add “Light or dark?” as the fourth 1280 × 800 screenshot. Show DevSniff and Minimal in separate columns, with light above dark and identical scan results in each popup.
- [ ] **Screenshot copy.** Review the two detail captions at store thumbnail size. Use captions in the README and consider Firefox's localizable screenshot descriptions. Firefox recommends keeping explanatory text outside the image. The Chrome and Edge publishing guides document image uploads and listing descriptions, and leave per-image captions undocumented. Decide whether a short line belongs in the Chrome and Edge image or in the listing description. [Chrome listing guide](https://developer.chrome.com/docs/webstore/cws-dashboard-listing#graphic-assets) · [Edge publishing guide](https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension#step-7-enter-store-listing-details-for-each-language) · [Firefox screenshot guidance](https://extensionworkshop.com/documentation/develop/create-an-appealing-listing/#focus-on-key-features-in-your-screenshots)
- [ ] **HTML export workflow.** Keep the Vue templates, SCSS, and sample scan as the editable source for the artwork. After design approval, choose an npm command for reproducible batch exports, an export button on the preview for individual assets, or both. Generate the same layouts at their target sizes and formats so edits to the preview carry through to published images.

## Verification

Run `npm run build:design` for the standalone build in `dist-design/` and `npm run check` for repository checks. Both passed during the review. Local Chromium checks covered desktop and 360 px layouts, logo colors and toolbar sizes, the three link weights, the square crop, artwork zoom and all six popup examples. These checks cover the mockup only.
