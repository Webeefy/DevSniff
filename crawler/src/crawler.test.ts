import { test } from "node:test";
import assert from "node:assert/strict";
import { eq } from "drizzle-orm";
import { chromium } from "playwright";
import { connect } from "./db.ts";
import { createRun, processRun, report } from "./jobs.ts";
import { parseOrigins, publicAddress } from "./network.ts";
import { fixtureOrigin, readFixture } from "./fixture.ts";
import { scan } from "./scan.ts";
import { runs } from "./schema.ts";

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

test("Chromium runs shared detectors on the final document and honors policy", async (t) => {
  const browser = await chromium.launch({ chromiumSandbox: true });
  t.after(() => browser.close());
  const visit = (path: string) => scan(browser, fixtureOrigin + path, readFixture);
  const result = await visit("/");
  assert.equal(result.outcome, "success", JSON.stringify(result));
  assert.equal(result.finalPage, "https://fixture.test/app");
  assert.deepEqual(Object.fromEntries(result.findings.map((item) => [item.id, item.version])), {
    caddy: undefined,
    wordpress: "6.9",
    vue: "3.5.13",
  });
  assert.equal((await visit("/private")).outcome, "policy");
  assert.equal((await visit("/blocked")).outcome, "blocked");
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
