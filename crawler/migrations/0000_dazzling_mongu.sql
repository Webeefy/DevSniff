CREATE TABLE "attempts" (
	"target" integer NOT NULL,
	"number" integer NOT NULL,
	"observed" timestamp with time zone DEFAULT now() NOT NULL,
	"elapsedMs" integer NOT NULL,
	"result" jsonb NOT NULL,
	CONSTRAINT "attempts_target_number_pk" PRIMARY KEY("target","number")
);
--> statement-breakpoint
CREATE TABLE "runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"revision" text NOT NULL,
	"created" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "targets" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "targets_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"run" uuid NOT NULL,
	"origin" text NOT NULL,
	"completed" timestamp with time zone,
	CONSTRAINT "targets_run_origin_unique" UNIQUE("run","origin")
);
--> statement-breakpoint
ALTER TABLE "attempts" ADD CONSTRAINT "attempts_target_targets_id_fk" FOREIGN KEY ("target") REFERENCES "public"."targets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "targets" ADD CONSTRAINT "targets_run_runs_id_fk" FOREIGN KEY ("run") REFERENCES "public"."runs"("id") ON DELETE cascade ON UPDATE no action;