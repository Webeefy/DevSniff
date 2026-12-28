# DevSniff landing page redesign

Discussion brief. Implementation has not started. Use the [design guide](../DESIGN.md) and interactive preview for the visual identity. This brief updates the page composition in [the earlier landing task](landing.md).

## Page

- Center “See what websites run on.” above a short description and a prominent install action for the visitor's browser. Keep access to all stores.
- Show the top of a single interactive browser at the bottom of the first viewport. Use that browser for the entire product demonstration. Avoid a separate popup in the hero.
- As the visitor scrolls, bring the browser up over the hero. Keep native scrolling, allow visitors to skip the demo and respect reduced motion. Keep the install action accessible.
- Follow with a compact “What it detects” catalog grouped by category, using monochrome marks and dashed rules. Finish with all three stores and a small footer with GitHub and Privacy links.
- Keep the site's light and dark themes, system preference and saved override independent of the popup appearance.

## Browser demo

Use a minimal browser frame with a clear address bar and a prominent DevSniff toolbar icon. Start with vertical tabs on desktop and a horizontal selector on narrow screens. Make the active tab obvious and support keyboard navigation.

Switching tabs updates the sample page, address, toolbar mark and example scan together. Let visitors open and close the popup from the toolbar. Convey “Know before you click” through the changing icon. Keep technology names and exact versions readable. Use local examples, with no live site requests or scanning.

Give each fictional site a distinct identity. Design only the visible page fragment, with intentional imagery and typography. Working examples follow.

| Tab     | Toolbar mark | Visual direction                                                 |
| ------- | ------------ | ---------------------------------------------------------------- |
| Forma   | React        | Industrial design studio, cream surfaces and product photography |
| Objects | Vue          | Furniture shop, warm tones and a product grid                    |
| Journal | WordPress    | Architecture magazine, serif type and editorial photography      |
| Metric  | Angular      | Analytics dashboard, charts and cool colors                      |

## Decisions to test

- Compare a partially visible open popup showing the first version on arrival with opening the popup as the browser rises. Check both on shorter laptop screens and mobile.
- Keep appearance controls easy to discover and visually attached to the demo. Try a clearly labeled strip at the bottom of the frame before considering the sidebar. Avoid implying these controls belong to the visitor's browser. Include DevSniff and Minimal, light and dark, and technology icons only as the shipped extension supports them.

## Architecture

- Build the entire website in Nuxt with Vue 3, TypeScript and SCSS. Use static site generation via `nuxt generate`. Keep server rendering enabled at build time so the main content and metadata are available in the initial HTML. No runtime server is required.
- Share the layout across pages. Split the landing sections and interactive demo into focused components. Keep the four sample sites small and visually consistent with DevSniff by sharing styles and implementing only the visible fragments.
- Keep Cloudflare Pages for this release. Preserve the domain, install redirects, browser selection, theme behavior, Privacy page generated from `PRIVACY.md` and custom 404. Consider GitHub Pages separately after the repository becomes public.
- Leave the changelog page, technology catalog by domain and online scanning for future work. The redesign introduces no collection of scan results.

## Review before release

Check both themes, mobile and desktop, reduced motion, keyboard focus, popup readability and all four tab transitions. Verify store selection and installation links, Privacy and 404. Confirm the examples match shipped detection capabilities. Run the website build and follow the [project verification checklist](../../AGENTS.md#verification).
