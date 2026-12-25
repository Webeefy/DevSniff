# Landing page refresh

- [x] Restore the saved landing page draft from the local stash.
- [x] Keep the dark design and bring the light palette in line with its hierarchy and component styling. Check contrast and mobile layouts in both themes.
- [x] Follow the system theme by default. Offer System, Light, and Dark, persist the choice across pages, and apply it before first paint. Follow OS changes while System is selected.
- [x] Update the popup preview to match the README and store example. Include Angular and jQuery versions, Express and nginx with their source headers, and the connection IP.
- [x] Replace the landing page’s source-install instructions with store availability. Prefer Chrome Web Store in desktop Chromium browsers and Firefox Add-ons in desktop Firefox. Keep both stores available through a manual choice. Show a pending state while each listing is unavailable. Keep store URLs and browser selection together so Edge can be added later.
- [x] Give `/privacy/` the site’s shared header, footer, typography, and theme controls. Render the existing policy from `PRIVACY.md` at the current URL. Reuse the layout for the future checker.
- [x] Use TypeScript for browser behavior and a separate Vite configuration with type checking for the static site. Preserve `npm run build:site` and the `dist-site/` output.
- [x] After the layout and install flow are ready, add subtle cursor-driven tilt to the popup preview. Keep it still on touch and when reduced motion is enabled.
- [x] Verify the production build, site routes, both themes, 320 px layouts, keyboard focus, and reduced motion. Check store selection in Firefox and Chromium browsers, and the fallback in other browsers.
- [ ] Add and verify the direct Chrome Web Store and Firefox Add-ons listing URLs when available. Check the live install links in their corresponding browsers.
- [ ] Publish the landing page after the store listings are available. Confirm that the Cloudflare Pages workflow deploys site changes before release.

See [website follow-ups](website-follow-ups.md) for Edge and the web checker.
