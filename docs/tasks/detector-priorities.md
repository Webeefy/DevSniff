# Detector priorities

Research snapshot, 2026-12-27. Checked items are implemented in the development build. The evidence table records the baseline before these changes.

## Verification on 2026-12-27

- Replayed 17 final responses. CloudFront matched Atlassian, Figma and JetBrains. Envoy matched Airbnb, Dropbox and Spotify. Netlify and nginx remained visible. Blank or missing pair members and my-envoy were rejected. Duplicate headers produced one match.
- Replayed 16 parseable HTML samples. Only Figma matched Emotion and only HubSpot matched HubSpot CMS. An independent customer site remains to be verified.
- Loaded the production build in an isolated Brave profile. A local page showed all four additions alongside Astro and jQuery, both CloudFront header names and 127.0.0.1. A separate CSSOM insertion matched Emotion. After a redirect, the new document showed only the connection IP despite matching headers on the redirect and iframe, a HubSpot Forms generator and a CSS class with a longer ID.
- Emotion checks up to 16 tagged styles. It samples eight serialized IDs and the first 32,768 characters per server tag, or eight CSS rules per client tag marked with data-s. Global styles alone, stripped attributes and late matches can be missed. Neither page detector infers a version.

## First release candidate

Start with **Amazon CloudFront and Envoy**. Two small changes in [serverHosting.ts](../../src/serverHosting.ts) would add information on six of the 17 successful responses below, including four where the current Server & Hosting matcher returned no technology. Both use data already collected. Neither needs another page scan or a network request.

[W3Techs' reverse proxy survey](https://w3techs.com/technologies/overview/proxy) ranks CloudFront immediately after Cloudflare, which DevSniff already covers. The [JavaScript library survey](https://w3techs.com/technologies/overview/javascript_library) puts jQuery and Bootstrap first. Both are already supported. Protect their coverage when extending the popup. This small, deliberately selected sample cannot estimate market share.

- [x] **Amazon CloudFront** — require nonempty `X-Amz-Cf-Id` and `X-Amz-Cf-Pop` on the same final main-document response. Show both header names as the source. Keep other hosting matches. The existing single-header table would accept either header independently, so use a separate paired check. A generic `Via`, `X-Cache`, or a CloudFront image URL is insufficient. Revisit single-header coverage only after measuring misses.
- [x] **Envoy** — add `envoy` to the server token table. Accept `Server: envoy` and a version suffix using the current parser. Reject `my-envoy` and a lone `x-envoy-upstream-service-time`. Describe it as a proxy in help text. Neither rule identifies the origin application or its cloud provider.
- [x] **Regression checks** — replay the minimal header combinations below with mixed casing, blank values, duplicates and each member of the pair missing. Then check redirects, iframe isolation, new document IDs and connection IP in a loaded build. Keep raw header values out of the popup and saved fixtures.

## Evidence from public pages

Fetched public homepages with curl, followed redirects and passed only the last response headers to the repository's `detectServerHosting` under Node 24. Inspected delivered HTML separately. No scripts ran, no consent was granted and no popup results were measured. A dash means no technology returned by that header function. The IP is outside this check.

| Final page                                                                                                                                         | Current header matches | Useful observation or expected change                                                                  |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------ |
| [Atlassian](https://www.atlassian.com/)                                                                                                            | —                      | CloudFront pair and CloudFront in Via, despite Server being AtlassianEdge                              |
| [Figma](https://www.figma.com/)                                                                                                                    | Netlify                | CloudFront pair and Via alongside X-Nf-Request-Id. Keep both matches                                   |
| [JetBrains](https://www.jetbrains.com/)                                                                                                            | nginx                  | CloudFront pair and Via alongside nginx                                                                |
| [Airbnb](https://www.airbnb.com/), [Dropbox](https://www.dropbox.com/), [Spotify](https://open.spotify.com/)                                       | — on each              | All three sent Server envoy. Spotify also had a multi-hop Via                                          |
| [Notion](https://www.notion.com/)                                                                                                                  | Cloudflare, Vercel     | Preserve both. X-Powered-By Next.js agrees with the page’s `__NEXT_DATA__`                             |
| [Nike](https://www.nike.com/nl/)                                                                                                                   | —                      | Initial / redirect sent AkamaiGHost. Final page sent unified-edge-router. Never carry Akamai over      |
| [Linear](https://linear.app/), [HubSpot](https://www.hubspot.com/), [Cloudflare](https://www.cloudflare.com/), [Shopify](https://www.shopify.com/) | Cloudflare on each     | Page signals discussed below                                                                           |
| [GitHub](https://github.com/), [Apple](https://www.apple.com/), [Adobe](https://www.adobe.com/), [Wikipedia](https://www.wikipedia.org/)           | — on each              | Adobe sent AkamaiNetStorage and Wikipedia sent ATS/9.2.17. Separate candidates for a later server pass |
| [Stripe](https://stripe.com/nl)                                                                                                                    | nginx                  | Control for nginx without the CloudFront pair                                                          |

Exclude the 202 response from Booking.com, the 403 responses from npm, Reddit, Canva and Zendesk, and failed connections from the comparison. Regional routing, deployment changes and browser sessions may produce different results.

## Next popup tasks, in order

1. [x] **HubSpot CMS** — the homepage had an exact `<meta name="generator" content="HubSpot">`. Add a case-insensitive exact match to the existing generator loop in [detectSupplemental.ts](../../src/content/detectSupplemental.ts). This is cheap and distinguishes the CMS from embedded marketing tools. Confirm on an independent customer domain alongside another technology. A form, tracking script or hubspotusercontent asset alone must leave CMS empty.
2. [ ] **Hotwire Turbo** — GitHub had both `turbo-cache-control` and `data-turbo-track="reload"`. Check the [documented attributes](https://turbo.hotwired.dev/reference/attributes) together, then verify a live Turbo API or registered turbo-frame element before reporting the library. Test a cached static copy and a page with only data-action. Do not infer Rails or Stimulus. Check that React and Turbo can appear together.
3. [ ] **OneTrust** — useful context when analytics tags are absent. Cloudflare served a first-party URL ending in `/scripttemplates/otSDKStub.js` with a nonempty `data-domain-script`, consistent with the [vendor snippet](https://developer.onetrust.com/onetrust/docs/bigcommerce). Match both on the same script. Atlassian used a custom wrapper and Airbnb exposed a CSS URL in configuration. Leave those cases unresolved without runtime confirmation. Test before and after consent. Show the integration under Consent, without claiming a user's choice or storing the ID.
4. [x] **Emotion** — Figma emitted a style tag with `data-emotion="fig …"` and matching prefixed selectors. Prototype a check for a style cache key, serialized IDs and a corresponding selector in that style block. Test a custom cache key, a hydrated page and a stray attribute. Defer if hydration removes the evidence or checking styles adds noticeable scan time. Never infer Material UI from Emotion.

## Improve existing results

- [ ] **Protect Next.js precision.** Compare Notion's JSON bootstrap and Figma's `self.__next_f.push` with Linear's `/_next/static/css/` URLs alongside `vite-rsc/client-reference`. The latter HTML lacked both bootstrap markers. Keep the current [runtime checks](../../src/content/detectPage.ts). Add a negative fixture with only those asset paths and a positive fixture for each router. A path alone must never trigger the React icon. Confirm the live page separately.
- [ ] **Explain page matches.** Start with short evidence labels for generator, runtime API and script URL, following the existing server source UI. Preserve the strongest evidence across retries. Cloudflare's Astro generator included an exact version, while HubSpot's did not. Show a version only in the first case. Keep URLs, identifiers and inline content out of labels.
- [ ] **Make repeat checks cheap.** Keep small synthetic HTML and header fixtures based on these cases. Record expected matches, coexistence, near misses and the date of the last live check. Verify jQuery with a reassigned dollar alias and Bootstrap CSS without JS. Compare scan duration on large pages before extending any repeated DOM walk.

## Defer or reject

- **Tailwind CSS** is attractive, but Shopify's inline `--tw-*` variables only establish a CSS signature. Copied components and compatible generators can produce similar output. Test a retained compiler banner plus multiple matching declarations on accessible styles before shipping. Avoid class-name guesses, full stylesheet downloads and version guesses.
- **Framer, Swiper and standalone Svelte** deserve a second sample. The Framer fetch failed and this review did not establish reliable independent examples for the others. Require a platform generator or a distinctive live API with matching DOM. A CDN image, a slider class or a scoped class hash is too weak.
- **Akamai and Fastly** need separate evidence rules. Start with exact Akamai server tokens and another live example. Generic Varnish, X-Served-By and cache headers are ambiguous. Keep the Nike redirect as a negative control.
- **Backend languages, databases and package versions from filenames** are poor bets. Proxies hide origins, filenames may carry build IDs and widgets can belong to third parties. Skip speculative labels, probes and extra permissions.

For each accepted page detector, follow [the repository checklist](../../AGENTS.md), keep it out of toolbar scans, update the popup preview and changelog, and verify the production build in a browser. Ship each rule independently so a noisy match can be removed without affecting the others.
