import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

/** The real migrations, in order, behind a minimal D1 lookalike over node:sqlite. For tests only. */
const dir = new URL("../../migrations/", import.meta.url);
const migrations = readdirSync(dir).sort();
export function applyMigration(raw: DatabaseSync, number: number) {
  raw.exec(readFileSync(new URL(migrations[number-1]!, dir), "utf8"));
}

export function memoryD1(through = migrations.length): { db: D1Database; raw: DatabaseSync } {
  const raw = new DatabaseSync(":memory:");
  for (let i = 1; i <= through; i++) applyMigration(raw, i);
  const statement = (sql: string, params: (string | number | null)[] = []) => ({
    bind: (...next: (string | number | null)[]) => statement(sql, next),
    first: async () => raw.prepare(sql).get(...params) ?? null,
    all: async () => ({ results: raw.prepare(sql).all(...params) }),
    run: async () => ({ meta: { changes: Number(raw.prepare(sql).run(...params).changes) } }),
  });
  const db = {
    prepare: (sql: string) => statement(sql),
    batch: async (statements: { all: () => Promise<unknown> }[]) => Promise.all(statements.map((s) => s.all())),
  };
  return { db: db as unknown as D1Database, raw };
}
