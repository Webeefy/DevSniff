# Build a local DevSniff crawler with PostgreSQL

Open task from the 2026-12-30 discussion. Start with the scanner. The first milestone is a reproducible run on 1,000 sites using Chromium and PostgreSQL on one machine. Public profiles, community submissions and reports can follow once we understand the data quality.

## Goals and boundaries

- Improve the extension's precision. Explain why each rule matched, find misleading signals and turn reviewed mistakes into regression tests. Prefer an unknown result over a weak claim.
- Build an independent history of what DevSniff observed on specific pages. Eventually use it for technology directories, programmatic SEO, original research and citable statistics.
- Preserve [No telemetry](../../PRIVACY.md). The extension keeps working offline from the database, without uploading browsing activity or querying a remote detection service. All collection comes from deliberate crawler runs.
- Share the actual detection rules across the extension and the crawler. Collect detailed evidence in the crawler first. Decide later how much to expose locally in the extension.

## Crawler MVP

Start with a command-line runner that accepts a fixed list of origins. Test one complete run on a small set of known pages before expanding to 1,000. For each input, the report should show the final page, outcome, detected technologies, versions and supporting rule IDs. Check that the summary accounts for every input exactly once, even after retries.

Keep sign-in, public submissions, a web dashboard and changes to the extension UI outside this milestone.

- [ ] Freeze a sample of 1,000 public web origins, provisionally from CrUX. Record the source month, sampling method, seed, original origins and any exclusions. Include several popularity bands. Report distinct hosts and registrable domains separately.
- [ ] Run Node.js, TypeScript, Playwright and Chromium locally on a laptop or desktop. Evaluate a Raspberry Pi with a small run before committing to overnight jobs.
- [ ] Run the existing DevSniff detectors on each homepage in a clean, signed-out context. Compare crawler and extension results on the same controlled pages under equivalent conditions.
- [ ] Save each attempt, its outcome, detector revision and sanitized evidence in local PostgreSQL. Persist the queue in the same database. Verify that a blocked page, login wall or timeout cannot become an empty successful scan.
- [ ] Produce a local summary of coverage, failures, rule frequencies, ambiguous cases and resource use. Review a sample of matches and misses by hand, including prominent sites where the homepage may be misleading.
- [ ] Interrupt and resume a run without losing completed results or counting retries twice. Check that running a second snapshot preserves the first.

After the MVP, if the pilot is stable, try 5,000–10,000 sites overnight. Set limits from measured throughput, bandwidth, disk usage and memory.

## Sources and sampling

| Source                                                              | Intended use                                                                                                                                       | Caveats                                                                                                                                                                                                             |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Chrome UX Report](https://developer.chrome.com/docs/crux/bigquery) | First choice for visited public origins. The monthly `origin_summary` contains origins. Use the monthly rank data separately for popularity bands. | Chrome coverage and eligibility bias the sample. Check query costs before running an export. Keep the attribution required by [CrUX methodology and CC BY 4.0](https://developer.chrome.com/docs/crux/methodology). |
| [Tranco](https://tranco-list.eu/)                                   | A reproducible ranking for a fixed comparison cohort. Save the list ID and configuration.                                                          | Check reuse terms for the selected list and its inputs before public use. A ranked domain may have several web origins.                                                                                             |
| [Common Crawl web graphs](https://commoncrawl.org/web-graphs)       | Later discovery of less popular hosts and domains using downloadable ranks.                                                                        | Filter stale entries and duplicates. Validate candidates in a live browser.                                                                                                                                         |
| Official showcases and customer stories                             | Find likely positives for Nuxt, Vue, Next.js, Astro, WordPress, Shopify and Webflow.                                                               | Verify the current page independently. A site may have migrated.                                                                                                                                                    |
| Manual selections                                                   | Review popular services, rare stacks, misleading signals and previously reported errors.                                                           | Record the review date, page role and reason for selection.                                                                                                                                                         |
| Links from visited pages and site owner suggestions                 | Optional future discovery.                                                                                                                         | Deduplicate, validate and review candidates before adding them to the queue.                                                                                                                                        |

Keep a representative sample of the chosen source separate from a deliberately difficult test set. Preserve all source memberships. Track both a fixed cohort for longitudinal comparisons and, later, a refreshed sample for current coverage. Never count showcase additions as random observations.

## One detection engine

Start from [the current detection behavior](../DETECTION.md). Keep a single implementation of every rule. A possible layout is `shared/detection/` for rules, `shared/technologies/` for metadata, `crawler/` for browser workers and `research/` for evaluation. Keep the extension and Nuxt site in their current locations. Decide the directory layout during implementation.

| Existing implementation                                                                                                         | Reuse in the crawler                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [detectPage](../../src/content/detectPage.ts)                                                                                   | Run the full popup checks, including runtime objects such as mounted Vue apps and React Fiber.       |
| [detectSupplemental](../../src/content/detectSupplemental.ts)                                                                   | Libraries, CMSs, storefronts and plugins.                                                            |
| [detectAnalytics](../../src/content/detectAnalytics.ts)                                                                         | Script references, resource timing and tag configuration. Record consent and interaction conditions. |
| [readReactVersion](../../src/content/readReactVersion.ts) and [readWordPressVersion](../../src/content/readWordPressVersion.ts) | Reuse bounded version lookups. Preserve origin, credential, timeout and byte restrictions.           |
| [detectServerHosting](../../src/serverHosting.ts)                                                                               | Match final main-document response headers. Keep Chrome session storage in the extension adapter.    |
| [usePageScan](../../src/popup/usePageScan.ts) and [result types](../../src/types/types.ts)                                      | Reference the retry window, document identity and existing result contract.                          |

Chrome serializes injected functions. Keep them self-contained and verify the production extension build after extracting shared logic. Use browser-specific adapters for injection, response capture, isolated execution and storage. Preserve toolbar performance and the popup's existing false, true and exact-version results. Test parity on the same document, including late initialization, redirects, frames and version conflicts.

## Browser run and page identity

1. Validate the public HTTP(S) destination and redirects. Exclude local and private network targets, respect site policies and robots.txt, identify the crawler and limit concurrency per host. Use isolated browser contexts with no personal profile.
2. Record requested and final page identity, redirect history, response status and relevant final top-level headers. Prevent frames, redirects and error documents from supplying the target's stack.
3. Run the detectors after load and repeat within the extension's current 1.2-second scan window. Record timing and browser settings. Keep subsequent checks attached to the same document. Treat a navigation as a new observation.
4. Save the outcome, then close the context. Bound retries and back off on failures. Distinguish success with no matches, partial results, redirects to sign-in, challenges, policy exclusions, timeouts, network errors and detector failures.
5. Start with full Chromium loads. Later compare resource blocking or an HTTP prefilter against full browser results before adopting either. Runtime and analytics coverage can change.

### Popular services and signed-in pages

Manually inspect top sites such as Instagram, TikTok and Spotify. Identify the public landing page, actual application, login screen and relevant subdomains. A marketing homepage alone cannot establish what runs in the player or feed. Later sample distinct public routes such as product pages, articles, documentation and stores.

Explore a separate, operator-assisted workflow where permitted. Use a dedicated test account and isolated local profile, let the operator sign in manually and handle MFA, then inspect an explicitly selected application page. Stop on session expiry or an access challenge. Do not bypass access controls. Keep signed-in runs out of the unattended public queue and community submissions.

Store only reviewed technology observations and a generic page role for private views. Exclude credentials, cookies, tokens, personal URLs, page content and account identifiers from logs, exports and the database. Keep browser state local and separate. Review publication suitability and report signed-in observations separately from public homepage statistics.

## Evidence and accuracy

Record stable rule IDs, technology, role if known, observed signal, scope, decision, version source, scan time and detector revision. Preserve weak or conflicting signals separately from accepted matches. A rule such as `vue.runtime.app-instance` can explain both a mounted application and where its version came from. Agree on strength labels before displaying them. Avoid numerical confidence claims without validation.

- **GitHub Pages.** Investigate the reported Wappalyzer match on github.com. Its cause is unverified. A GitHub link, text mention, third-party github.io image or shared infrastructure cannot establish where the main document is hosted. Check a real Pages site, a custom domain and unrelated lookalikes. After independent review, keep github.com as a regression case if appropriate. Fix the rule instead of adding a domain exception.
- **WordPress.** Compare generator metadata, REST discovery, wp-includes and wp-content references. Review sites with only a wp-content asset for remote images, static exports, migrations and headless deployments.
- **Roles.** Distinguish a React widget from the primary application and Cloudflare's edge from the origin host. Track CMS, rendering library, framework, plugin, CDN, hosting, analytics and build tools separately when evidence supports the distinction.

### Detection Lab

The lab can serve both products. Start with local reports. Later the extension could show the same evidence for the current page in a local “How we detected it” view. A public website could show sanitized evidence, scan dates, coverage, failures and methodology. For example, report a Cloudflare challenge when confirmed. A Cloudflare header and a 403 alone do not establish who blocked the request. Keep sensitive data and review controls separate from public views.

- Count matches by rule and combinations of rules. Sample cases supported by one weak signal.
- Queue anomalies for review, including Nuxt without Vue, Next.js without React, WooCommerce without WordPress, multiple CMSs, conflicting versions and sudden changes in match frequency. These are leads, not automatic errors.
- Build a dated, independently reviewed set of positives, negatives, lookalikes, coexistence cases, known versions and past regressions. Start with [existing coverage notes](detection-coverage.md). Keep minimal sanitized fixtures where possible.
- Compare old and new rules on the same inputs. List gained and lost matches and inspect changed decisions before release. Replay stored evidence where sufficient and revisit pages for new signals.
- Measure precision, recall, exact-version accuracy, version coverage, repeatability and runtime per technology. Include independently verified misses and keep a holdout set. Distinguish detector changes from real site migrations.

## Storage and operating costs

Run the Node.js 24 TypeScript CLI directly on the host. Playwright controls a separately installed Chromium build. Use headless mode for routine jobs and a visible browser for debugging and parity checks. Keep the extension and the crawler on the same detector implementations.

Docker Compose runs PostgreSQL on loopback with a named volume. Use pg for connections, Drizzle ORM for typed queries and Drizzle Kit for versioned SQL migrations. Keep schema, migrations and Compose configuration in Git. Keep credentials, database files and reports local. Use SQL for analysis, with Drizzle Studio as an optional viewer. No cloud account, separate queue service or API is required.

Store run IDs, targets, attempts and sanitized findings in PostgreSQL. Commit each attempt and its queue update in one transaction so interrupted runs can resume. Generate readable summaries under `crawler/data.local/reports/<run-id>.json` from PostgreSQL. Test backup and restore with pg_dump and pg_restore before moving to another host.

### After the MVP — hosted options reviewed on 2026-12-30

- [Turso Free](https://turso.tech/pricing) includes 5 GB storage, 500 million rows read and 10 million rows written per month. The [remote TypeScript client](https://docs.turso.tech/sdk/ts/reference) uses fetch without native dependencies.
- [Neon Free](https://neon.com/docs/introduction/plans) offers PostgreSQL with 1 GB storage, 100 CU-hours and 5 GB outbound transfer per project per month. It supports a later move to self-hosted PostgreSQL without changing database engines.
- [Aiven Free](https://aiven.io/free-postgresql-database) offers 1 GB PostgreSQL storage and powers down after inactivity. [Cloudflare D1](https://developers.cloudflare.com/d1/platform/pricing/) has a [500 MB per-database limit](https://developers.cloudflare.com/d1/platform/limits/) and 100,000 daily row writes including index updates. At 10,000 sites, ten billable writes per site would consume the daily allowance.

### Storage and analytics

Revisit hosted storage only when multiple machines need a shared database. Compare storage per scan and query costs against Turso before choosing a provider. If the history grows large, test exporting dated snapshots to Parquet and analyzing them locally with DuckDB. Verify that archive totals match the database before changing retention. Consider ClickHouse later if interactive historical queries outgrow this approach.

Keep registrable domains, hosts, origins, pages, sources, jobs, scan attempts, technologies, detections, evidence, reviews and detector revisions distinguishable. Append observations over time. Maintain a latest successful view alongside the latest attempt so a failed refresh cannot erase a previous result. Avoid bulk storage of HTML, scripts, HAR files, raw headers and query strings.

Illustrative capacity estimates assume five seconds per page, ten concurrent pages and 2 MB transferred per page. These are arithmetic estimates before overhead, retries, rate limits and hardware constraints.

|     Sites | Ideal elapsed time | Transfer |
| --------: | -----------------: | -------: |
|     1,000 |         8 min 20 s |     2 GB |
|     5,000 |             42 min |    10 GB |
|    10,000 |         1 h 23 min |    20 GB |
|   100,000 |        13 h 53 min |   200 GB |
| 1,000,000 |           5 d 19 h |     2 TB |

Measure actual throughput, peak memory, bytes transferred, database growth and failure rates before scaling. Possible later milestones are 50,000–100,000 sites for a public catalog, then 500,000 and eventually a million if useful. A possible refresh schedule is weekly for the top 1,000, fortnightly for the next band through 10,000, monthly through 100,000 and every two to three months beyond that. Recheck the test set when rules change.

## Later experiments

### Community crawler

Consider publishing a standalone crawler that volunteers deliberately run on public sites. Offer explicit submission with a preview of the data. Credit verified contributions with a username and optional validated GitHub profile. Exclude arbitrary promotional URLs. Keep participation independent of extension use.

Start with assigned public targets, a versioned evidence format, deduplication, submission limits and independent spot checks. Treat submissions as unverified until reviewed or reproduced. Track provenance and separate community coverage from the controlled statistical sample. Decide how to handle abuse, corrections and credit before launch.

### Public catalog and original research

- Site profiles such as `/sites/github.com` could show checked pages, scope, technology roles, versions, supporting evidence, scan outcomes, dates, history, related sites and a way to verify locally.
- Technology pages such as `/technologies/nuxt` could include adoption, versions, examples, co-occurrence and trends. Combine lists and profiles when they answer the same search intent.
- Compare technologies such as Vue and React or Nuxt and Next.js. Explore Vue 2 adoption, Astro growth, CMS and CDN combinations, and independently confirmed migrations.
- Consider starting with 30–50 technology pages, 100–500 substantial site profiles and one original report. Index selectively under [Google's guidance on scaled content](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content/). Revisit Nuxt prerendering and caching as the catalog grows.
- Publish dated reports with stable URLs, source attribution, methods, counts, denominators, failures, limitations, charts and downloadable aggregate CSVs. Describe the measured cohort precisely. Make findings easy to verify and cite without assuming search visibility or AI citations.

### Job postings

Explore a parser for public job postings as a separate source of company-level technology claims. Preserve the posting date, source and context. A hiring requirement may describe an internal system, a future migration or a preferred skill. Keep it separate from direct observations of the company's website.

## Local pilot on 2026-12-30

The [crawler sample](../../crawler/sample.txt) contains 12 public project homepages. This is a deliberately selected QA set. Keep it separate from prevalence statistics. The [crawler README](../../crawler/README.md) describes the local screenshot layout and DNS modes.

- The first sequential run took 31.38 seconds. All 12 final documents returned HTTP 200. Three results were complete and nine were partial. Visual review of all 12 captures showed the intended pages without visible challenge screens. The JPEGs totaled 1,008,675 bytes.
- A repeat with process sampling took 42 seconds including a retry. Peak summed RSS across the worker process tree was about 840 MiB, sampled every 250 ms. Shared memory may be counted more than once.
- Skipped resources included scripts, images, fonts and a non-GET ping. A later run exposed connection resets fetching robots.txt for Vue and React. The worker now distinguishes transport failures from policy restrictions. Both pages rendered on a focused rerun with partial results.
- Investigate getbootstrap.com separately. The crawler identified Astro, Cloudflare and Fathom. Check actual component or stylesheet evidence before drawing conclusions about Bootstrap. Compare with the extension in a clean browser before scaling.
