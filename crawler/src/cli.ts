import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { connect } from "./db.ts";
import { createRun, processRun, report } from "./jobs.ts";
import { parseOrigins } from "./network.ts";
import { scan } from "./scan.ts";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { "tunnel-dns": { type: "boolean" }, headed: { type: "boolean" } },
});
const [command, input] = positionals;
if (!input || positionals.length !== 2 || !["start", "resume", "report"].includes(command))
  throw new Error(
    "Usage: npm run crawl -- start <file> | resume <id> | report <id> [--headed] [--tunnel-dns]",
  );
const db = connect();
try {
  const hash = createHash("sha256");
  for (const file of [
    "detectPage",
    "detectSupplemental",
    "detectAnalytics",
    "readReactVersion",
    "readWordPressVersion",
  ]) {
    hash.update(await readFile("../src/content/" + file + ".ts"));
  }
  for (const file of [
    "../src/serverHosting.ts",
    "src/network.ts",
    "src/tunnel.ts",
    "src/screenshot.ts",
    "src/scan.ts",
    "package-lock.json",
  ])
    hash.update(await readFile(file));
  const revision = hash
    .update(JSON.stringify([!!values.headed, !!values["tunnel-dns"]]))
    .digest("hex");
  const id =
    command === "start"
      ? await createRun(db, revision, parseOrigins(await readFile(input, "utf8")))
      : input;
  if (command !== "report") {
    console.log("Run", id);
    const browser = await chromium.launch({ headless: !values.headed, chromiumSandbox: true });
    try {
      await processRun(db, id, revision, async (origin, targetId, attempt) => {
        const name = new URL(origin).hostname.replace(/[^a-z0-9.-]/gi, "_").slice(0, 120);
        const result = await scan(browser, origin, {
          tunnelDns: values["tunnel-dns"],
          screenshotPath:
            "data.local/screenshots/" + id + "/" + name + "-" + targetId + "-" + attempt + ".jpg",
        });
        console.log(origin, result.outcome);
        return result;
      });
    } finally {
      await browser.close();
    }
  }
  const summary = await report(db, id);
  const directory = "data.local/reports";
  await mkdir(directory, { recursive: true });
  const path = directory + "/" + summary.run.id + ".json";
  await writeFile(path, JSON.stringify(summary, null, 2) + "\n");
  console.log(path, summary.outcomes);
} finally {
  await db.$client.end();
}
