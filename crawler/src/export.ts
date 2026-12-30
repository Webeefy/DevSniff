import { copyFile, mkdir, realpath, rename, writeFile } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { connect } from "./db.ts";
import type { ScanReview } from "../../shared/scanReview.ts";
import { technologyGroups } from "../../src/popup/technologyGroups.ts";
import { serverTechnologies } from "../../shared/serverTechnologies.ts";

const icons = new Map<string, string>(
  Object.entries(serverTechnologies).map(([id, t]) => [id, t.icon]),
);
for (const group of technologyGroups) {
  for (const [id, , icon = id] of group.items) icons.set(id, icon);
}

const gallery = "data.local/gallery";
const db = connect();
try {
  const { rows } = await db.$client.query<ScanReview & { file: string | null }>(`
    SELECT h.scan_id AS id, h.run_id AS run, h.origin, h.domain,
           h.scanned_at AS "scannedAt", h.status, h.http_status AS http,
           h.elapsed_ms AS elapsed, h.final_page AS page, h.screenshot_path AS file,
           coalesce(a.result->'skipped','{}') AS skipped,
           coalesce((
             SELECT jsonb_agg(jsonb_build_object(
               'slug',t.slug,'name',t.name,'version',d.version,
               'sources',array(SELECT source FROM evidence WHERE detection_id=d.id ORDER BY source)
             ) ORDER BY t.category,t.name)
             FROM detections d JOIN technologies t ON t.slug=d.technology_id
             WHERE d.scan_id=h.scan_id
           ),'[]') AS technologies
    FROM scan_history h JOIN scans s ON s.id=h.scan_id
    JOIN attempts a ON a.target=s.target AND a.number=s.attempt
    WHERE h.domain !~ '[.]test[.]?$'
    ORDER BY h.scanned_at DESC,h.scan_id DESC
  `);
  await mkdir(gallery, { recursive: true });
  const scans: ScanReview[] = [];
  for (const { file, ...scan } of rows) {
    for (const tech of scan.technologies) tech.icon = icons.get(tech.slug);
    if (file?.endsWith(".jpg")) {
      const path = await realpath(file).catch(() => null);
      if (path?.startsWith(resolve("data.local/screenshots", scan.run) + sep)) {
        const name = scan.id + ".jpg";
        await copyFile(path, gallery + "/" + name);
        scan.image = "/scan-data/" + name;
      }
    }
    scans.push(scan);
  }
  await writeFile(gallery + "/scans.tmp", JSON.stringify(scans));
  await rename(gallery + "/scans.tmp", gallery + "/scans.json");
  console.log("Exported", scans.length, "local scans for /scans/.");
} finally {
  await db.$client.end();
}
