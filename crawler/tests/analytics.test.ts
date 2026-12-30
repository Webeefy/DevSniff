import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { connect } from "../src/db.ts";

test("historical and new attempts have matching scans, findings and sources", async (t) => {
  const db = connect();
  t.after(() => db.$client.end());
  const { rows } = await db.$client.query(`
 WITH expected AS (
   SELECT a.target,a.number,f->>'id' AS slug,f->>'version' AS version,src.source
   FROM attempts a
   LEFT JOIN LATERAL jsonb_array_elements(a.result->'findings') f ON true
   LEFT JOIN LATERAL jsonb_array_elements_text(f->'sources') src(source) ON true
 ), actual AS (
   SELECT s.target,s.attempt,d.technology_id,d.version,e.source
   FROM scans s LEFT JOIN detections d ON d.scan_id=s.id
   LEFT JOIN evidence e ON e.detection_id=d.id
 )
 (TABLE expected EXCEPT ALL TABLE actual)
 UNION ALL (TABLE actual EXCEPT ALL TABLE expected)
 `);
  assert.deepEqual(rows, []);
});

test("latest stack, aggregates, full-scan changes and failed retries", async (t) => {
  const db = connect();
  t.after(() => db.$client.end());
  const client = await db.$client.connect();
  const domain = randomUUID() + ".invalid";
  const write = async (
    outcome: string,
    findings: { id: string; version?: string; sources: string[] }[],
  ) => {
    await client.query(
      `
 WITH r AS (INSERT INTO runs (revision) VALUES ('test') RETURNING id),
 target AS (INSERT INTO targets (run,origin) SELECT id,$1 FROM r RETURNING id)
 INSERT INTO attempts (target,number,"elapsedMs",result) SELECT id,1,80,$2 FROM target
 `,
      ["https://" + domain, JSON.stringify({ outcome, findings })],
    );
  };
  const stack = async () =>
    (
      await client.query(
        "SELECT technology, version, status FROM site_stack WHERE domain=$1 ORDER BY technology",
        [domain],
      )
    ).rows;
  const vue = { id: "vue", version: "3.5.0", sources: ["core.vue"] };
  const react = { id: "react", sources: ["core.react", "readReactVersion"] };
  try {
    await client.query("BEGIN ISOLATION LEVEL REPEATABLE READ");
    const counts = async () =>
      (
        await client.query(
          "SELECT coalesce(sum(sites_count),0)::int AS n FROM technology_usage WHERE slug='vue'",
        )
      ).rows[0].n;
    const before = await counts();
    await write("success", [vue, react]);
    await write("partial", [vue]);
    await write("network_error", []);
    assert.deepEqual(await stack(), [{ technology: "Vue", version: "3.5.0", status: "partial" }]);
    assert.equal(await counts(), before + 1);
    await write("success", [
      { ...vue, version: "3.5.1" },
      { id: "nuxt", sources: ["core.nuxt"] },
    ]);
    const changes = await client.query(
      "SELECT slug,change FROM technology_changes WHERE domain=$1 ORDER BY slug",
      [domain],
    );
    assert.deepEqual(changes.rows, [
      { slug: "nuxt", change: "added" },
      { slug: "react", change: "removed" },
      { slug: "vue", change: "version_changed" },
    ]);
    await write("success", []);
    assert.deepEqual(await stack(), []);
    assert.equal(await counts(), before);
  } finally {
    await client.query("ROLLBACK");
    client.release();
  }
});
