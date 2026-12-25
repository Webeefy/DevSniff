# Landing page refresh

- [x] Restore the saved landing page draft from the local stash.
- [x] Keep the dark design and bring the light palette in line with its hierarchy and component styling. Check contrast and mobile layouts in both themes.
- [x] Follow the system theme until the first manual choice. Toggle between light and dark with one button, persist the choice across pages, and apply it before first paint.
- [x] Update the popup preview to match the README and store example. Include Angular and jQuery versions, Express and nginx with their source headers, and the connection IP.
- [x] Replace the landing page’s source-install instructions with store availability. Feature Microsoft Edge Add-ons in desktop Edge, Firefox Add-ons in desktop Firefox, and Chrome Web Store in other desktop Chromium browsers. List all three stores and show Coming soon until each direct listing URL is ready.
- [x] Give `/privacy/` the site’s shared header, footer, typography, and theme controls. Render the existing policy from `PRIVACY.md` at the current URL. Reuse the layout for the future checker.
- [x] Use TypeScript for browser behavior and a separate Vite configuration with type checking for the static site. Preserve `npm run build:site` and the `dist-site/` output.
- [x] After the layout and install flow are ready, add subtle cursor-driven tilt to the popup preview. Keep it still on touch and when reduced motion is enabled.
- [x] Verify the production build, site routes, both themes, 320 px layouts, keyboard focus, and reduced motion. Check store selection in Firefox and Chromium browsers, and the fallback in other browsers.

## Release checklist

- [x] Chrome Web Store review passed.
- [ ] Wait for Firefox Add-ons approval. The submission is in review.
- [ ] Deploy the landing page and privacy policy to Cloudflare Pages. Check both live routes and verify the deployment workflow. The site can be hosted ahead of the store release. Share the site URL at release.
- [ ] Release in Chrome Web Store and Firefox Add-ons once Firefox approves the submission. Add and verify the direct install links in the corresponding browsers when the listings are live.
- [ ] Make the repository public after the store release.

See [website follow-ups](website-follow-ups.md) for the Edge listing and the web checker.
