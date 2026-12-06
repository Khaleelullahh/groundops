import path from "node:path";
import { fileURLToPath } from "node:url";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { createDatabase } from "./client";
import { loadWorkspaceEnv, workspaceRoot } from "./env";
import { syncAccessControl } from "./seed/sync-access-control";

export async function runMigrations(connectionString: string) {
  const migrationsFolder = process.env.MIGRATIONS_DIR ?? path.join(workspaceRoot, "drizzle/migrations");
  const { db, pool } = createDatabase(connectionString, { max: 1 });
  try {
    await migrate(db, { migrationsFolder });
    await syncAccessControl(db);
  } finally {
    await pool.end();
  }
}

const isEntrypoint = !!process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntrypoint) {
  loadWorkspaceEnv();
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required");
  await runMigrations(url);
  console.info("Migrations applied.");
}
