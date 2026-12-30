import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import assert from "node:assert/strict";
import { eq } from "drizzle-orm";
import { chromium } from "playwright";
import { connect } from "../src/db.ts";
import { createRun, processRun, report } from "../src/jobs.ts";
import { parseOrigins, publicAddress, allowResolved } from "../src/network.ts";
import { fixtureOrigin, readFixture } from "./fixtures/site.ts";
import { scan } from "../src/scan.ts";
import { runs } from "../src/schema.ts";

test("deduplicate origins and reject local destinations, credentials and paths", () => {
  assert.deepEqual(parseOrigins("https://EXAMPLE.org/\nhttps://example.org"), [
    "https://example.org",
  ]);
  for (const input of [
    "file:///etc/hosts",
    "https://user@example.com",
    "https://example.org/a",
    "http://127.1",
    "http://[::1]",
    "http://10.1.1.1",
  ])
    assert.throws(() => parseOrigins(input));
  assert.equal(publicAddress("::ffff:192.168.0.1"), false);
});

test("tunnel DNS is opt-in and limited to named HTTPS destinations", () => {
  const site = new URL("https://example.org");
  assert.equal(allowResolved(site, "198.18.0.70", false), false);
  assert.equal(allowResolved(site, "198.18.0.70", true), true);
  assert.equal(allowResolved(new URL("http://example.org"), "198.18.0.70", true), false);
  for (const ip of ["10.1.1.1", "127.0.0.1", "::1", "169.254.169.254", "192.168.1.10"])
    assert.equal(allowResolved(site, ip, true), false);
  assert.throws(() => allowResolved(new URL("https://198.18.0.70"), "198.18.0.70", true));
});

test("Chromium runs shared detectors on the final document and honors policy", async (t) => {
  const browser = await chromium.launch({ chromiumSandbox: true });
  t.after(() => browser.close());
  const dir = await mkdtemp(join(tmpdir(), "devsniff-test-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const visit = (path: string) =>
    scan(browser, fixtureOrigin + path, {
      read: readFixture,
      screenshotPath: join(dir, (path.slice(1) || "root") + ".jpg"),
    });
  const reset = await scan(browser, fixtureOrigin, {
    read: async () => {
      throw Object.assign(new Error("reset"), { code: "ECONNRESET" });
    },
  });
  assert.equal(reset.outcome, "network_error");
  assert.deepEqual(reset.skipped, { "Document.robots_ECONNRESET": 1 });
  const result = await visit("/");
  assert.equal(result.outcome, "success", JSON.stringify(result));
  assert.equal(result.finalPage, "http://fixture.test/app");
  assert.deepEqual(Object.fromEntries(result.findings.map((item) => [item.id, item.version])), {
    caddy: undefined,
    wordpress: "6.9",
    vue: "3.5.13",
  });
  const denied = await visit("/private");
  assert.equal(denied.outcome, "policy");
  assert.equal(denied.screenshot, undefined);
  assert.equal((await visit("/bounce")).outcome, "policy");
  const partial = await visit("/partial");
  assert.equal(partial.outcome, "partial");
  assert.deepEqual(partial.skipped, { "Script.robots_disallowed": 1 });
  const blocked = await visit("/blocked");
  assert.equal(blocked.outcome, "blocked");
  for (const observation of [blocked, result]) {
    const image = observation.screenshot;
    assert.ok(image);
    const bytes = await readFile(image.path);
    assert.equal(bytes.length, image.bytes);
    assert.equal(bytes.readUInt16BE(), 0xffd8);
    assert.deepEqual([image.width, image.height], [1440, 900]);
  }
  assert.equal((await visit("/login")).outcome, "login");
  const empty = await visit("/empty");
  assert.equal(empty.outcome, "success");
  assert.deepEqual(empty.findings, []);
});

test("resume after interruption, count retries once and retain previous runs", async (t) => {
  const db = connect();
  t.after(() => db.$client.end());
  const make = async () => {
    const id = await createRun(db, "test", ["https://a.test", "https://b.test"]);
    t.after(async () => {
      const cleanup = connect();
      try {
        await cleanup.delete(runs).where(eq(runs.id, id));
        await cleanup.$client.query(`
          DELETE FROM sites WHERE origin IN ('https://a.test','https://b.test')
            AND NOT EXISTS (SELECT 1 FROM scans WHERE site_id = sites.id)
        `);
      } finally {
        await cleanup.$client.end();
      }
    });
    return id;
  };
  const id = await make();
  let calls = 0;
  await assert.rejects(
    processRun(db, id, "test", async () => {
      if (++calls === 3) throw new Error("interrupted");
      return { outcome: calls === 1 ? "success" : "timeout", findings: [] };
    }),
    /interrupted/,
  );
  assert.deepEqual((await report(db, id)).outcomes, { success: 1, pending: 1 });
  await processRun(db, id, "test", async (origin) => {
    assert.equal(origin, "https://b.test");
    return { outcome: "blocked", findings: [] };
  });
  const next = await make();
  assert.deepEqual((await report(db, next)).outcomes, { pending: 2 });
  const summary = await report(db, id);
  assert.deepEqual(summary.outcomes, { success: 1, blocked: 1 });
  assert.equal(summary.rows[1].attempt, 2);
});
