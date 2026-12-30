import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { technologyGroups } from "../../src/popup/technologyGroups.ts";
import { serverTechnologies } from "../../shared/serverTechnologies.ts";
import { connect } from "./db.ts";
import { technologies } from "./schema.ts";

const catalog = technologyGroups.flatMap(({ label, items }) =>
  items.map(([slug, name]) => ({ slug, name, category: label })),
);
const servers = Object.entries(serverTechnologies).map(([slug, { name }]) => ({
  slug,
  name,
  category: "Server & Hosting",
}));
const db = connect();
try {
  await migrate(db, { migrationsFolder: "migrations" });
  await db
    .insert(technologies)
    .values([...catalog, ...servers])
    .onConflictDoUpdate({
      target: technologies.slug,
      set: { name: sql`excluded.name`, category: sql`excluded.category` },
    });
} finally {
  await db.$client.end();
}
