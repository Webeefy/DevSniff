import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";

export function connect() {
  const password = process.env.POSTGRES_PASSWORD;
  if (!password) throw new Error("Missing POSTGRES_PASSWORD");
  const pool = new pg.Pool({
    host: "127.0.0.1",
    port: Number(process.env.POSTGRES_PORT ?? 55432),
    database: "devsniff",
    user: "devsniff",
    password,
    connectionTimeoutMillis: 5000,
  });
  return drizzle(pool);
}
