import { and, eq, isNull, sql } from "drizzle-orm";
import type { connect } from "./db.ts";
import { runs, targets, attempts } from "./schema.ts";
import type { Observation } from "./scan.ts";
type Database = ReturnType<typeof connect>;

export function createRun(db: Database, revision: string, origins: string[]) {
  return db.transaction(async (tx) => {
    const [run] = await tx.insert(runs).values({ revision }).returning();
    await tx.insert(targets).values(origins.map((origin) => ({ origin, run: run.id })));
    return run.id;
  });
}

export async function processRun(
  db: Database,
  run: string,
  revision: string,
  visit: (origin: string, targetId: number, attempt: number) => Promise<Observation>,
) {
  const [record] = await db.select().from(runs).where(eq(runs.id, run));
  if (!record || record.revision !== revision)
    throw new Error("Missing run or different detector revision");
  const queue = await db
    .select()
    .from(targets)
    .where(and(eq(targets.run, run), isNull(targets.completed)))
    .orderBy(targets.id);
  for (const target of queue) {
    const [previous] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(attempts)
      .where(eq(attempts.target, target.id));
    for (let number = previous.count + 1; number <= 2; number++) {
      const start = Date.now();
      const result = await visit(target.origin, target.id, number);
      const retry = number === 1 && ["network_error", "timeout"].includes(result.outcome);
      await db.transaction(async (tx) => {
        await tx
          .insert(attempts)
          .values({ target: target.id, number, result, elapsedMs: Date.now() - start });
        if (!retry)
          await tx.update(targets).set({ completed: new Date() }).where(eq(targets.id, target.id));
      });
      if (!retry) break;
    }
  }
}

export async function report(db: Database, id: string) {
  const [run] = await db.select().from(runs).where(eq(runs.id, id));
  if (!run) throw new Error("Unknown run");
  const rows = await db
    .selectDistinctOn([targets.id], {
      origin: targets.origin,
      completed: targets.completed,
      attempt: attempts.number,
      observed: attempts.observed,
      elapsedMs: attempts.elapsedMs,
      result: attempts.result,
    })
    .from(targets)
    .leftJoin(attempts, eq(attempts.target, targets.id))
    .where(eq(targets.run, id))
    .orderBy(targets.id, sql`${attempts.number} desc`);
  const counts = (values: string[]) =>
    Object.fromEntries(
      Object.entries(Object.groupBy(values, (v) => v)).map(([key, items]) => [key, items?.length]),
    );
  const outcomes = counts(
    rows.map((row) => (row.completed && row.result ? row.result.outcome : "pending")),
  );
  const sources = counts(
    rows.flatMap((row) => row.result?.findings.flatMap((item) => item.sources) ?? []),
  );
  return { run, total: rows.length, outcomes, sources, rows };
}
