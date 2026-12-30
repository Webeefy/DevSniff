# DevSniff crawler

Run a single local worker with Node.js 24 and Docker Compose. The extension and website do not need the crawler dependencies. Install the root dependencies first for TypeScript checks.

## Setup

From the repository root, enter `crawler/` and run the following commands there. Generate the local password only on first setup. The PostgreSQL volume retains the original credentials across restarts.

```sh
cd crawler
npm ci
npx playwright install chromium
node -e 'require("node:fs").writeFileSync(".env", "POSTGRES_PASSWORD=" + require("node:crypto").randomBytes(24).toString("hex") + "\n", {flag:"wx",mode:0o600})'
npm run db
npm run migrate
npm test
npm run crawl -- start sample.txt
```

Only the tests use the in-memory pages in `tests/fixtures/`. The CLI sample visits 12 public project homepages. Review the list before starting. A crawl uses a new signed-out Chromium context for each attempt.

PostgreSQL 18 listens on `127.0.0.1:55432` by default. The database and role are both `devsniff`. Set `POSTGRES_PORT` in `.env` to change the host port. Use `docker compose stop` to stop the service while retaining the named volume. Keep the password and exports out of Git.

## Runs

Supply one bare public HTTP(S) origin per line in a local file such as `data.local/sites.txt`. Blank lines and lines starting with `#` are ignored. Check permission and site policies before running. Start with a few known pages.

```sh
npm run crawl -- start data.local/sites.txt
npm run crawl -- start sample.txt --headed
npm run crawl -- resume <run-id>
npm run crawl -- report <run-id>
```

Use the printed UUID in place of `<run-id>`. Resume with the same browser mode, DNS mode, detector revision and dependency lock. Use only one worker per run. A new start creates a new snapshot. Each network failure or timeout gets one retry. Reports in `data.local/reports/` show the latest attempt per target. PostgreSQL retains all recorded attempts. The report command regenerates a summary without launching Chromium.

Use `npm run generate` after editing the schema. Review and commit the generated SQL and metadata. Run `../node_modules/.bin/tsc -p .` for crawler type checks.

## Explore results in PostgreSQL

Run `npm run migrate` to apply schema changes and refresh the technology catalog from the extension. Existing attempts are indexed without another crawl. In a database client, refresh the `public` schema and open **Views → site_stack**. Filter by `domain` or `technology`.

```sql
SELECT technology, version, category, status, scanned_at
FROM site_stack WHERE domain = 'vuejs.org' ORDER BY technology;

SELECT domain, version, status
FROM site_stack WHERE technology = 'Vue' ORDER BY domain;

SELECT * FROM technology_usage ORDER BY sites_count DESC, technology;
SELECT * FROM technology_versions WHERE slug = 'vue' ORDER BY sites_count DESC;
SELECT * FROM scan_history WHERE domain = 'vuejs.org' ORDER BY scanned_at DESC;
SELECT * FROM technology_changes ORDER BY scanned_at DESC LIMIT 50;

SELECT s.domain, s.technology, e.source
FROM site_stack s JOIN evidence e ON e.detection_id = s.detection_id
WHERE s.domain = 'vuejs.org';
```

- A site is one requested origin. The domain column contains the exact hostname, including subdomains. HTTP and HTTPS count separately. Check `scan_history.final_page` for redirects.
- `site_stack` uses the latest successful or partial observation per origin. A failed refresh preserves earlier results. An empty successful scan clears previous matches. Partial observations can omit technologies. Check `scan_history` for every attempt, including failures and empty results.
- Usage and version counts include partial observations and expose their number in `partial_count`. A null version means unknown. The stack, aggregates and changes exclude synthetic `.test` hosts.
- `technology_changes` compares consecutive complete scans only. Check both detector revisions before attributing a difference to a site migration. An unknown version becoming known can also appear as a version change.
- Treat `attempts` as an append-only raw log. Its insert trigger populates `sites`, `scans`, `detections` and `evidence` in the same transaction. The original JSON stays available for diagnostics. Sources preserve the detector identifiers and header names actually recorded. Detailed rule IDs remain null until supplied by the detectors.

## Visual review

Each rendered page gets a local JPEG of the first 1440 × 900 viewport at quality 75, including rendered errors, login walls and challenges. Find images under `data.local/screenshots/<run-id>/`. Filenames include the hostname, target ID and attempt number. The PostgreSQL attempt result and JSON report store the path relative to the crawler directory, capture time, dimensions and byte count. A failed capture sets `screenshotFailed` without discarding findings. Requests stopped before rendering have no image.

Keep captures local. They can contain page content or location-specific details. Removing an old screenshot directory leaves its historical metadata in PostgreSQL. There is no automatic expiration or upload.

## Network behavior

- Keep the default DNS mode for normal networks. If a trusted VPN synthesizes DNS records in `198.18.0.0/15`, use `npm run crawl -- start sample.txt --tunnel-dns`. This explicitly trusts that tunnel for named HTTPS destinations only. Direct reserved IPs, loopback, private destinations and custom ports remain blocked. TLS verification stays enabled.
- A per-context loopback proxy connects Chromium to approved addresses. Chromium handles HTTPS rendering, redirects, cookies, compression and TLS. Node fetches robots.txt and plain HTTP responses with a 5 MiB limit. The worker identifies as DevSniffBot. It checks each origin's robots policy, treats 404/410 as absent, and skips unavailable policies and positive crawl delays.
- The worker visits one homepage at a time. It limits each page to 250 intercepted requests, six top-level document requests and a 25-second scan deadline. Screenshots have a separate three-second deadline. Non-GET requests, service workers and WebSockets remain disabled. Results can differ from a regular browser.
- A `partial` result retains the findings. Check `skipped` for counts by resource type and reason, including robots policy failures and excluded methods. These counts describe the interception layer and do not cover every browser error.

## Pilot limitations

- Login and challenge detection uses heuristics. The report records detector categories and technology IDs for page matches, header names for server matches, and the reader name for fallback versions. Detailed evidence for individual page rules and comparison with live extension results are pending.
- The [research task](../docs/tasks/site-technology-database.md) tracks the larger sample, manual review and later analytics work.

## Local scan library

From the repository root, run `npm run dev:scans` with PostgreSQL running. Open [the scan library](http://127.0.0.1:3031/scans/). This command exports a local snapshot and starts the Nuxt development server on loopback. Keep the server private. Refresh the snapshot after new runs with `npm --prefix crawler run export:scans` and reload the page.

The grid shows the latest attempt per origin, including errors, and excludes synthetic `.test` hosts. Search by hostname, technology or version and filter by status. Open a card and choose a date in History to inspect an earlier attempt, including retries. Click the screenshot to open it at full size. Use the arrow keys to browse sites and press Escape or click the backdrop to close.

The export stores JSON and copies of available screenshots in `crawler/data.local/gallery/`. It requires no database credentials in the browser. The review route and asset directory are enabled only in the dedicated development mode. Static production builds exclude both. Removing original captures does not remove previously exported copies.
