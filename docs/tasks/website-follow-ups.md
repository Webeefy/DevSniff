# Website follow-ups

## Microsoft Edge Add-ons

- [ ] After approval, add and verify the direct Edge Add-ons listing URL.
- [ ] Recognize Edge before Chrome and show Edge Add-ons as the primary action in Edge. Keep the manual store choice available and verify the fallback for other browsers.

## Website technology checker

- [ ] Prototype a TypeScript endpoint that accepts a public site URL and detects technologies without launching a browser. Evaluate Cloudflare Workers and its free-tier limits before choosing a host.
- [ ] Start with response headers, HTML metadata, and script and stylesheet references. Reuse compatible extension matchers and show the evidence for each match. Explain which runtime-only signals the checker cannot see.
- [ ] Reuse the landing page and Privacy page layout and theme. Design loading, results, empty, and error states.
- [ ] Set request limits and restrict outbound fetching to public HTTP(S) destinations, including after redirects.
- [ ] Define how submitted URLs and diagnostics are handled. Document the checker’s actual data practices on the Privacy page before launch.
