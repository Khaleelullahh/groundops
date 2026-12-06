import "server-only";
import { createDatabase, type Database } from "@groundops/database";
import { env } from "@/env";

const globalForDb = globalThis as unknown as { groundopsDb?: Database };

export const db: Database = globalForDb.groundopsDb ?? createDatabase(env.DATABASE_URL).db;
if (env.NODE_ENV !== "production") globalForDb.groundopsDb = db;
