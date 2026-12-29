# DevSniff design concept

> Historical design notes. Follow the [DevSniff design guide](../DESIGN.md) for current decisions and implementation guidance.

Generate one coordinated visual proposal for the website's link preview, the browser extension popup, and the screenshots and promotional artwork used in the README and browser stores. Start with a mockup board so the designs can be reviewed together. This task covers visual exploration. Leave the landing page redesign, implementation, and publishing for later.

## Design direction

Use the scan results as the visual anchor. The current popup gives DevSniff a recognizable structure through its monospaced text, dashed category dividers, and values aligned to the right. Refine the hierarchy so the domain is easy to spot, the URL is secondary, and versions and header names are easy to scan. Use the same popup design in the board, the link artwork, and the screenshots.

Use the square grid from the current social preview and the corner marks from the Chrome Web Store promo tile to frame the popup in promotional artwork. Keep both subtle enough for the interface to stand out. The same framing can surround the pixel logo on small artwork. Keep the results surface clear so the grid and corner marks never interfere with text.

Use the existing pixel logo and the headline “See what websites run on.” for promotional artwork. Let the logo and product name carry the identity across light and dark backgrounds. When the placement includes a description, use it to identify DevSniff as a browser extension. The brand treatment and layout should still be recognizable without relying on a particular color palette.

## Mockups to generate

| Placement                          | What to show                                                                                                                                                                                                                                                                                                 |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Website link preview               | A wide 1280 × 640 image for the site and GitHub, with the logo, name, and headline on the left and the full popup on the right. Show it inside a mobile message card with the page title and domain below the image. Include a compact square crop to see what remains recognizable when space is limited.   |
| Extension popup                    | A standalone mockup at the current 328 px width, shown at actual size on the board. Include the DevSniff header, the scanned domain and URL, and grouped results with a consistent right edge for versions and header names.                                                                                 |
| Store icon                         | Present the existing pixel logo as a square store asset for Chrome at 128 × 128 px and Edge at its recommended 300 × 300 px. Compare the two sizes side by side and keep the original proportions and sharp pixel edges.                                                                                     |
| README and store screenshots       | One full product image using the current 1280 × 800 store screenshot as the size reference. Show the complete scan with room to read the values. Add one supporting screenshot that highlights how to read an exact version and a server header while keeping the popup layout faithful to the main example. |
| Small store promo tile             | A 440 × 280 composition for Chrome Web Store and Edge Add-ons. Use the logo, wordmark, and corner marks at a size that reads well in a store listing.                                                                                                                                                        |
| Marquee and large store promo tile | A separate 1400 × 560 composition for Chrome Web Store and Edge Add-ons. Use the wide canvas for a clear headline and a full popup framed by the shared grid and corner marks. Give the screenshot enough room to read without stretching the small tile or cropping its artwork.                            |

Use the same sample scan for the completed state across assets. The current example is `localhost` with Angular `v21.0.0`, jQuery `v3.7.1`, Express from `X-Powered-By`, nginx from `Server`, and connection IP `127.0.0.1`.

## Export sizes for later

| Placement                       | Export reference                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chrome Web Store                | Up to five screenshots at 1280 × 800 or 640 × 400 px. Small promo tile at 440 × 280 px, optional marquee at 1400 × 560 px, and store icon at 128 × 128 px. The dashboard accepts JPEG or 24-bit PNG without alpha for screenshots and both promo tiles. [Chrome listing documentation](https://developer.chrome.com/docs/webstore/cws-dashboard-listing#graphic-assets)                                                                                                    |
| Microsoft Edge Add-ons          | Up to six screenshots. Use 1280 × 800 px, which both Partner Center and the publishing guide list. Partner Center lists 640 × 400 px as the smaller size and the publishing guide lists 640 × 480 px. Small promo tile at 440 × 280 px and large PNG tile at 1400 × 560 px. Square store logo at least 128 × 128 px, with 300 × 300 px recommended. [Edge publishing documentation](https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension) |
| Firefox Add-ons                 | Screenshots at 1280 × 800 px recommended. Prepare a version with any explanatory copy in the caption, as Mozilla recommends keeping added text off the image. [Firefox listing guidance](https://extensionworkshop.com/documentation/develop/create-an-appealing-listing/#focus-on-key-features-in-your-screenshots)                                                                                                                                                       |
| GitHub and website link preview | Use the same 1280 × 640 px image for both. GitHub recommends this size for best display and accepts PNG, JPG, or GIF files under 1 MB. [GitHub social preview documentation](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview)                                                                                                                        |

Use 1280 × 800 px as the shared screenshot canvas for all three stores and the README. Use opaque 24-bit PNG for the Chrome screenshots and tiles, and reuse the large PNG tile in Edge. The mockup board includes both tile sizes and the two icon sizes. Produce upload-ready exports after the design is approved.

## Review

- [ ] Present the mockups together and provide separate views large enough to inspect the text and details.
- [ ] Check the standalone popup at 328 px. Verify the domain, group headings, versions, and header names are easy to locate and read.
- [ ] Check the link artwork at about 320 px wide and in a centered square crop. Check whether the project name or pixel logo survives the crop.
- [ ] Check that the README and store screenshots show the same popup as the standalone mockup.
- [ ] Check both store icon sizes and both promo tiles. Verify the small tile remains recognizable at reduced size and the large tile uses its wider canvas without stretching the artwork.

## References

- [Current popup design and sample states](../design-preview.html)
- [Popup styles](../../src/popup/style.scss)
- [Pixel logo](../../public/logo.svg)
- [Current website and GitHub link artwork](../../site/public/social-preview.png)
- [Screenshot shared by the README and Chrome Web Store](../chrome-web-store/screenshots/01-overview.png)
- [Chrome Web Store small promo tile](../chrome-web-store/small-promo-tile.png)
