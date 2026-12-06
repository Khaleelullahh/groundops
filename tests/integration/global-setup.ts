import { runMigrations } from "../../packages/database/src/migrate";

export default async function setup() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error("TEST_DATABASE_URL is required for integration tests");
  await runMigrations(url);
}
