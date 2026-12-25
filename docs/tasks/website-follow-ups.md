# Website follow-ups

## Microsoft Edge Add-ons

- [ ] After approval, add and verify the direct Edge Add-ons listing URL.
- [ ] Recognize Edge before Chrome and show Edge Add-ons as the primary action in Edge. Keep the manual store choice available and verify the fallback for other browsers.

## Website technology checker

- [x] Add a same-origin Cloudflare Pages Function for static website scans. Check the production request and CPU limits after deploying.
- [x] Share static signatures and server header matchers with the extension. Show the evidence for each match and explain differences from the extension.
- [x] Reuse the landing page and Privacy page layout and theme. Include loading, results, empty, and error states.
- [x] Bound requests, check public HTTP(S) URLs at each redirect, and limit traffic per isolate.
- [x] Document the checker’s data handling on the Privacy page.
- [ ] Verify request behavior and quota usage on the deployed Cloudflare endpoint.

### Website checker verification

- December 25, 2026, local Pages runtime: `https://example.com/` returned Cloudflare with `CF-Ray` as evidence. The checker reported a timeout for `https://www.gov.uk/` during the local run.
- December 25, 2026, local response fixtures: the final page returned Angular, Astro, Next.js, Nuxt, WordPress, Bootstrap, htmx, Express, and nginx together. A similar-looking unrelated script and generator produced no matches. A challenge page, a redirect to a private address, and oversized input returned their respective errors.
- December 25, 2026, local replay of the Vue.js homepage HTML: detected Vue from the VitePress bootstrap without running page scripts. Marker names in ordinary text, a JSON script, and separate JavaScript tags produced no Vue match.
