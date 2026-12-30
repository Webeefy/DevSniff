import { migrate } from "drizzle-orm/node-postgres/migrator";
import { connect } from "./db.ts";
const db = connect();
try {
  await migrate(db, { migrationsFolder: "migrations" });
} finally {
  await db.$client.end();
}
