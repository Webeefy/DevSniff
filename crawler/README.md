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

The sample uses a synthetic `https://fixture.test` page served in memory. It redirects to a page with a Caddy header, a WordPress generator and a late Vue instance. No external website is contacted. The report should contain Caddy, WordPress 6.9 and Vue 3.5.13. Exclude fixture runs from research samples.

PostgreSQL 18 listens on `127.0.0.1:55432` by default. The database and role are both `devsniff`. Set `POSTGRES_PORT` in `.env` to change the host port. Use `docker compose stop` to stop the service while retaining the named volume. Keep the password and exports out of Git.

## Runs

Supply one bare public HTTP(S) origin per line in a local file such as `data.local/sites.txt`. Blank lines and lines starting with `#` are ignored. Check permission and site policies before running. Start with a few known pages.

```sh
npm run crawl -- start data.local/sites.txt
npm run crawl -- start sample.txt --headed
npm run crawl -- resume <run-id>
npm run crawl -- report <run-id>
```

Use the printed UUID in place of `<run-id>`. Resume with the same browser mode, detector revision and dependency lock. Use only one worker per run. A new start creates a new snapshot. Each network failure or timeout gets one retry. Reports in `data.local/reports/` show the latest attempt per target. PostgreSQL retains all recorded attempts. The report command regenerates a summary without launching Chromium.

Use `npm run generate` after editing the schema. Review and commit the generated SQL and metadata. Run `../node_modules/.bin/tsc -p .` for crawler type checks.

## Pilot limitations

- The worker serializes requests per origin, checks robots.txt and skips sites with a positive crawl delay. It checks up to five main-document redirects and rejects nonpublic addresses, credentials and custom ports. A DNS proxy returning reserved addresses can cause a `restricted` result.
- Chromium renders responses supplied by a GET-only Node transport. It drops cookies, blocks service workers and WebSockets, and limits response size to 5 MiB and routed requests to 150 per page. Redirected subresources and unsupported content encodings can produce partial results. The browser context closes after at most 25 seconds. These conditions can change what loads compared with a normal browser.
- Login and challenge detection uses heuristics. The report records detector categories and technology IDs for page matches, header names for server matches, and the reader name for fallback versions. Detailed evidence for individual page rules and comparison with live extension results are pending.
- The [research task](../docs/tasks/site-technology-database.md) tracks the larger sample, manual review and later analytics work.
