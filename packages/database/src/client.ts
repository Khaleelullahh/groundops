import { drizzle } from "drizzle-orm/node-postgres";
import { Pool, type PoolConfig } from "pg";
import * as schema from "./schema";

export function createDatabase(connectionString: string, options: Omit<PoolConfig, "connectionString"> = {}) {
  const pool = new Pool({ connectionString, ...options });
  const db = drizzle(pool, { schema, casing: "snake_case" });
  return { db, pool };
}

export type Database = ReturnType<typeof createDatabase>["db"];
