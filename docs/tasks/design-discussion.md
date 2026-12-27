# DevSniff design discussion

Run `npm run dev:design` to review the [Vue mockup](../design/) for the [design concept task](design-concept.md). These changes apply to the preview. The extension and landing page remain unchanged.

## Review on 2026-12-28

- [x] Keep dark and light appearances. The neutral dark surface and the white light surface are the current favorites. Keep the green pair available for comparison.
- [x] Try **Neutral + green** first in the preview. It combines neutral surfaces and green version text with green promotional backgrounds. Keep Neutral and Neutral + amber as references.
- [ ] Choose whether to ship both neutral and green palettes. Decide how to follow the system appearance and whether to offer a manual override.
- [x] Keep the 328 px popup, monospace type, dashed dividers and right-aligned values. Reduce the prominence of the domain and category labels, and add two pixels of vertical space per row.
- [x] Keep monochrome technology icons enabled by default. Use a package outline when a logo is missing. The checkbox remains available for comparison.
- [x] Omit repeated “Detected” labels. Use a muted dash with a “Version unknown” tooltip for missing versions. Keep the pending lookup explicit.

- [ ] **Accent presets and browser colors.** Discuss whether DevSniff should offer several accent presets and whether browser or system colors should be an optional accent source. Treat light and dark mode as a separate choice from the accent. CSS can follow the preferred light or dark scheme and expose a system accent where supported. The system accent may differ from the Chrome toolbar color. Chrome's public extension API reference provides no documented getter for the active toolbar color. Firefox exposes extension-supplied theme colors through `theme.getCurrent()` and can return an empty result. Keep any browser-color option open for a feasibility check and discuss a fixed fallback. [CSS dark mode](https://developer.chrome.com/docs/modern-web-guidance/guides/visual-design/dark-mode) · [CSS system colors](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/system-color) · [Chrome extension API reference](https://developer.chrome.com/docs/extensions/reference/api) · [Firefox theme API](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/theme/getCurrent)

## Artwork background comparison

- [x] Compare Light green, Dark green and Mixed across all 11 previews. Use the artwork background control independently of the popup palette.
- [x] Use **Light green** (`#E6EDDB`) across all promotional artwork. Keep Dark green and Mixed available for comparison in the preview. The graphite panels stand out in the screenshots and wide banner. In Mixed, the dark middle screenshot draws attention away from the rest of the series. Dark green makes the 320 px link card stand out on white, but the popup edges are harder to distinguish in the detail shots.

## Link preview and promotion

- [x] Loosen headline spacing and keep “See what websites run on.” The original centered crop cut through both the headline and popup. The new link image keeps the logo, headline and description inside the center square. Technology marks flank the copy at full width. The wide store banner retains the popup on the right.
- [ ] Review the same image at 1280 × 640, in the 320 px card and in the centered square crop. Check whether the shorter description is legible at listing size.
- [ ] Compare the two 440 × 280 tiles with and without “Website technology detector”. [Chrome promo artwork guidance](https://developer.chrome.com/docs/webstore/images#promotional-images)

## Screenshots and exports

- [x] Keep the grid outside the browser. Repeating it inside blurred the boundary between the artwork and the sample site. Replace the empty placeholders with an illustrated article.
- [x] Split the near-identical screenshots into three 1280 × 800 compositions. Show the complete scan in a browser, zoom into framework and library versions, then feature server headers and the connection IP.
- [ ] **Screenshot copy.** Review the two detail captions at store thumbnail size. Use captions in the README and consider Firefox's localizable screenshot descriptions. Firefox recommends keeping explanatory text outside the image. The Chrome and Edge publishing guides document image uploads and listing descriptions, and leave per-image captions undocumented. Decide whether a short line belongs in the Chrome and Edge image or in the listing description. [Chrome listing guide](https://developer.chrome.com/docs/webstore/cws-dashboard-listing#graphic-assets) · [Edge publishing guide](https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension#step-7-enter-store-listing-details-for-each-language) · [Firefox screenshot guidance](https://extensionworkshop.com/documentation/develop/create-an-appealing-listing/#focus-on-key-features-in-your-screenshots)
- [ ] **HTML export workflow.** Keep the Vue templates, SCSS, and sample scan as the editable source for the artwork. After design approval, choose an npm command for reproducible batch exports, an export button on the preview for individual assets, or both. Generate the same layouts at their target sizes and formats so edits to the preview carry through to published images.
