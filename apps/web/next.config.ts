import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const workspaceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

// The single `.env` lives at the workspace root; Next only reads env files from the app directory.
const rootEnvFile = path.join(workspaceRoot, ".env");
if (existsSync(rootEnvFile)) process.loadEnvFile(rootEnvFile);

const nextConfig: NextConfig = {
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  outputFileTracingRoot: workspaceRoot,
  transpilePackages: [
    "@groundops/auth",
    "@groundops/database",
    "@groundops/email",
    "@groundops/organizations",
    "@groundops/permissions",
    "@groundops/shared",
    "@groundops/validation",
  ],
  serverExternalPackages: ["pg", "nodemailer"],
  experimental: { authInterrupts: true },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: workspaceRoot,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
