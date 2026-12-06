import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { loadWorkspaceEnv } from "./packages/database/src/env";

loadWorkspaceEnv();

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    projects: [
      {
        extends: true,
        plugins: [react()],
        test: {
          name: "unit",
          environment: "node",
          include: ["apps/**/*.test.{ts,tsx}", "packages/**/*.test.ts"],
          exclude: ["**/node_modules/**", "**/*.integration.test.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          environment: "node",
          include: ["apps/**/*.integration.test.ts", "packages/**/*.integration.test.ts"],
          exclude: ["**/node_modules/**"],
          globalSetup: ["tests/integration/global-setup.ts"],
          fileParallelism: false,
          testTimeout: 20_000,
          hookTimeout: 60_000,
        },
      },
    ],
  },
});
