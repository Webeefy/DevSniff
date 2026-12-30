import {
  pgTable,
  foreignKey,
  index,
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

export const sites = pgTable(
  "sites",
  {
    id: integer().generatedAlwaysAsIdentity().primaryKey(),
    origin: text().notNull().unique(),
    domain: text().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("sites_domain_idx").on(t.domain)],
);

export const technologies = pgTable("technologies", {
  slug: text().primaryKey(),
  name: text().notNull(),
  category: text().notNull(),
});

export const scans = pgTable(
  "scans",
  {
    id: integer().generatedAlwaysAsIdentity().primaryKey(),
    siteId: integer("site_id")
      .notNull()
      .references(() => sites.id),
    target: integer().notNull(),
    attempt: integer().notNull(),
    scannedAt: timestamp("scanned_at", { withTimezone: true }).notNull(),
    status: text().notNull(),
    httpStatus: integer("http_status"),
    finalPage: text("final_page"),
    screenshotPath: text("screenshot_path"),
  },
  (t) => [
    foreignKey({
      columns: [t.target, t.attempt],
      foreignColumns: [attempts.target, attempts.number],
    }).onDelete("cascade"),
    unique().on(t.target, t.attempt),
    index("scans_latest_idx").on(t.siteId, t.scannedAt.desc(), t.id.desc()),
  ],
);

export const detections = pgTable(
  "detections",
  {
    id: integer().generatedAlwaysAsIdentity().primaryKey(),
    scanId: integer("scan_id")
      .notNull()
      .references(() => scans.id, { onDelete: "cascade" }),
    technologyId: text("technology_id")
      .notNull()
      .references(() => technologies.slug),
    version: text(),
  },
  (t) => [
    unique().on(t.scanId, t.technologyId),
    index("detections_technology_idx").on(t.technologyId, t.scanId),
  ],
);

export const evidence = pgTable(
  "evidence",
  {
    detectionId: integer("detection_id")
      .notNull()
      .references(() => detections.id, { onDelete: "cascade" }),
    source: text().notNull(),
    ruleId: text("rule_id"),
  },
  (t) => [primaryKey({ columns: [t.detectionId, t.source] })],
);
