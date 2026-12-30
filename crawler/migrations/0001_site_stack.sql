CREATE TABLE "detections" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "detections_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"scan_id" integer NOT NULL,
	"technology_id" text NOT NULL,
	"version" text,
	CONSTRAINT "detections_scan_id_technology_id_unique" UNIQUE("scan_id","technology_id")
);
--> statement-breakpoint
CREATE TABLE "evidence" (
	"detection_id" integer NOT NULL,
	"source" text NOT NULL,
	"rule_id" text,
	CONSTRAINT "evidence_detection_id_source_pk" PRIMARY KEY("detection_id","source")
);
--> statement-breakpoint
CREATE TABLE "scans" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "scans_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"site_id" integer NOT NULL,
	"target" integer NOT NULL,
	"attempt" integer NOT NULL,
	"scanned_at" timestamp with time zone NOT NULL,
	"status" text NOT NULL,
	"http_status" integer,
	"final_page" text,
	"screenshot_path" text,
	CONSTRAINT "scans_target_attempt_unique" UNIQUE("target","attempt")
);
--> statement-breakpoint
CREATE TABLE "sites" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "sites_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"origin" text NOT NULL,
	"domain" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "sites_origin_unique" UNIQUE("origin")
);
--> statement-breakpoint
CREATE TABLE "technologies" (
	"slug" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"category" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "detections" ADD CONSTRAINT "detections_scan_id_scans_id_fk" FOREIGN KEY ("scan_id") REFERENCES "public"."scans"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detections" ADD CONSTRAINT "detections_technology_id_technologies_slug_fk" FOREIGN KEY ("technology_id") REFERENCES "public"."technologies"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidence" ADD CONSTRAINT "evidence_detection_id_detections_id_fk" FOREIGN KEY ("detection_id") REFERENCES "public"."detections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scans" ADD CONSTRAINT "scans_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scans" ADD CONSTRAINT "scans_target_attempt_attempts_target_number_fk" FOREIGN KEY ("target","attempt") REFERENCES "public"."attempts"("target","number") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "detections_technology_idx" ON "detections" USING btree ("technology_id","scan_id");--> statement-breakpoint
CREATE INDEX "scans_latest_idx" ON "scans" USING btree ("site_id","scanned_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "sites_domain_idx" ON "sites" USING btree ("domain");
--> statement-breakpoint
-- Attempts are append-only. Use the same projection for old and new observations.
CREATE FUNCTION record_scan(a attempts) RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  requested text;
  site_key integer;
  scan_key integer;
BEGIN
  SELECT origin INTO STRICT requested FROM targets WHERE id = a.target;
  INSERT INTO sites (origin, domain, created_at)
  VALUES (requested, split_part(requested, '://', 2), a.observed)
  ON CONFLICT (origin) DO NOTHING;
  SELECT id INTO STRICT site_key FROM sites WHERE origin = requested;

  INSERT INTO scans (site_id, target, attempt, scanned_at, status, http_status, final_page, screenshot_path)
  VALUES (site_key, a.target, a.number, a.observed, a.result->>'outcome',
          (a.result->>'status')::integer, a.result->>'finalPage', a.result#>>'{screenshot,path}')
  RETURNING id INTO scan_key;

  -- Preserve identifiers from retired or newer detectors, even before catalog sync.
  INSERT INTO technologies (slug, name, category)
  SELECT f->>'id', f->>'id', 'Uncategorized'
  FROM jsonb_array_elements(a.result->'findings') f
  ON CONFLICT (slug) DO NOTHING;

  WITH findings AS (
    SELECT * FROM jsonb_to_recordset(a.result->'findings') AS f(id text, version text, sources jsonb)
  ), inserted AS (
    INSERT INTO detections (scan_id, technology_id, version)
    SELECT scan_key, id, version FROM findings
    RETURNING id, technology_id
  )
  INSERT INTO evidence (detection_id, source)
  SELECT DISTINCT d.id, s.source
  FROM inserted d JOIN findings f ON f.id = d.technology_id
  CROSS JOIN LATERAL jsonb_array_elements_text(f.sources) s(source);
END;
$$;
--> statement-breakpoint
CREATE FUNCTION record_new_attempt() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM record_scan(NEW);
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER project_attempt AFTER INSERT ON attempts
FOR EACH ROW EXECUTE FUNCTION record_new_attempt();
--> statement-breakpoint
DO $$
DECLARE
  a attempts;
BEGIN
  FOR a IN SELECT * FROM attempts ORDER BY observed, target, number LOOP
    PERFORM record_scan(a);
  END LOOP;
END;
$$;
--> statement-breakpoint
CREATE VIEW scan_history AS
SELECT s.id AS scan_id, s.site_id, site.domain, site.origin, t.run AS run_id,
       r.revision, s.scanned_at, s.status, s.http_status, s.final_page,
       s.screenshot_path, s.attempt, a."elapsedMs" AS elapsed_ms
FROM scans s
JOIN sites site ON site.id = s.site_id
JOIN targets t ON t.id = s.target
JOIN runs r ON r.id = t.run
JOIN attempts a ON (a.target,a.number) = (s.target,s.attempt);
--> statement-breakpoint
-- Choose the observation first so a successful empty scan clears stale matches.
CREATE VIEW site_stack AS
SELECT site.domain, site.origin, tech.slug, tech.name AS technology, tech.category,
       d.version, last_scan.scanned_at, last_scan.status, last_scan.id AS scan_id,
       last_scan.screenshot_path, d.id AS detection_id
FROM sites site
CROSS JOIN LATERAL (
  SELECT * FROM scans s
  WHERE s.site_id = site.id AND s.status IN ('success','partial')
  ORDER BY s.scanned_at DESC NULLS LAST, s.id DESC NULLS LAST LIMIT 1
) last_scan
JOIN detections d ON d.scan_id = last_scan.id
JOIN technologies tech ON tech.slug = d.technology_id
WHERE site.domain !~ '[.]test[.]?$';
--> statement-breakpoint
CREATE VIEW technology_usage AS
SELECT slug, technology, category, count(*) AS sites_count,
       count(*) FILTER (WHERE status = 'partial') AS partial_count
FROM site_stack GROUP BY slug, technology, category;
--> statement-breakpoint
CREATE VIEW technology_versions AS
SELECT slug, technology, version, count(*) AS sites_count,
       count(*) FILTER (WHERE status = 'partial') AS partial_count
FROM site_stack GROUP BY slug, technology, version;
--> statement-breakpoint
-- Only compare complete observations. Expose both revisions for review.
CREATE VIEW technology_changes AS
WITH pairs AS (
  SELECT *, lag(scan_id) OVER w AS previous_scan_id, lag(revision) OVER w AS previous_revision
  FROM scan_history WHERE status = 'success' AND domain !~ '[.]test[.]?$'
  WINDOW w AS (PARTITION BY site_id ORDER BY scanned_at, scan_id)
)
SELECT p.domain, p.origin, p.scanned_at, p.previous_scan_id, p.scan_id,
       p.previous_revision, p.revision, tech.slug, tech.name AS technology,
       delta.old_version, delta.new_version, delta.change
FROM pairs p
CROSS JOIN LATERAL (
  SELECT technology_id, old.version AS old_version, curr.version AS new_version,
         CASE WHEN old.id IS NULL THEN 'added'
              WHEN curr.id IS NULL THEN 'removed'
              ELSE 'version_changed' END AS change
  FROM (SELECT * FROM detections WHERE scan_id = p.previous_scan_id) old
  FULL JOIN (SELECT * FROM detections WHERE scan_id = p.scan_id) curr USING (technology_id)
  WHERE old.id IS NULL OR curr.id IS NULL OR old.version IS DISTINCT FROM curr.version
) delta
JOIN technologies tech ON tech.slug = delta.technology_id
WHERE p.previous_scan_id IS NOT NULL;
