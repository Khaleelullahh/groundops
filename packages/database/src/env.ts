import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const workspaceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

/** Loads the workspace-root `.env` into `process.env`; variables already set take precedence. */
export function loadWorkspaceEnv() {
  const file = path.join(workspaceRoot, ".env");
  if (existsSync(file)) process.loadEnvFile(file);
}
