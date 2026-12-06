import { sql } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { createDatabase } from "./client";

const { db, pool } = createDatabase(process.env.TEST_DATABASE_URL!);

afterAll(() => pool.end());

describe("database client", () => {
  it("connects to PostgreSQL", async () => {
    const result = await db.execute<{ ok: number }>(sql`select 1 as ok`);
    expect(result.rows[0]?.ok).toBe(1);
  });
});
