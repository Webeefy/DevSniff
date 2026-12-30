import {
  pgTable,
  text,
  integer,
  jsonb,
  uuid,
  timestamp,
  primaryKey,
  unique,
} from "drizzle-orm/pg-core";
import type { Observation } from "./scan.ts";

export const runs = pgTable("runs", {
  id: uuid().defaultRandom().primaryKey(),
  revision: text().notNull(),
  created: timestamp({ withTimezone: true }).defaultNow().notNull(),
});

export const targets = pgTable(
  "targets",
  {
    id: integer().generatedAlwaysAsIdentity().primaryKey(),
    run: uuid()
      .notNull()
      .references(() => runs.id, { onDelete: "cascade" }),
    origin: text().notNull(),
    completed: timestamp({ withTimezone: true }),
  },
  (t) => [unique().on(t.run, t.origin)],
);

export const attempts = pgTable(
  "attempts",
  {
    target: integer()
      .notNull()
      .references(() => targets.id, { onDelete: "cascade" }),
    number: integer().notNull(),
    observed: timestamp({ withTimezone: true }).defaultNow().notNull(),
    elapsedMs: integer().notNull(),
    result: jsonb().$type<Observation>().notNull(),
  },
  (t) => [primaryKey({ columns: [t.target, t.number] })],
);
