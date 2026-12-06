import { z } from "zod";

const booleanString = z
  .enum(["true", "false"])
  .default("false")
  .transform((value) => value === "true");

export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.url(),
  APP_URL: z.url().default("http://localhost:3000"),
  BETTER_AUTH_SECRET: z.string().min(32, "Must be at least 32 characters").optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(1025),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  SMTP_SECURE: booleanString,
  EMAIL_FROM: z.string().default("GroundOps <no-reply@groundops.local>"),
});

export type Env = Omit<z.infer<typeof envSchema>, "BETTER_AUTH_SECRET"> & { BETTER_AUTH_SECRET: string };

// Only used outside production so a fresh checkout runs without extra setup.
const DEVELOPMENT_SECRET = "groundops-development-secret-do-not-use-in-production";

const BUILD_PLACEHOLDERS = {
  DATABASE_URL: "postgres://build:build@localhost:5432/build",
  BETTER_AUTH_SECRET: "build-placeholder-secret-build-placeholder",
};

function withSecret(data: z.infer<typeof envSchema>): Env {
  if (data.BETTER_AUTH_SECRET) return { ...data, BETTER_AUTH_SECRET: data.BETTER_AUTH_SECRET };
  if (data.NODE_ENV === "production") {
    throw new Error("Invalid environment variables:\n  - BETTER_AUTH_SECRET: Required in production");
  }
  return { ...data, BETTER_AUTH_SECRET: DEVELOPMENT_SECRET };
}

export function parseEnv(input: Record<string, string | undefined>): Env {
  // Blank values (e.g. `BETTER_AUTH_SECRET=` copied from .env.example) count as unset.
  const source = Object.fromEntries(Object.entries(input).filter(([, value]) => value !== ""));
  // `next build` imports server modules without runtime secrets.
  if (source.NEXT_PHASE === "phase-production-build") {
    return withSecret(envSchema.parse({ ...BUILD_PLACEHOLDERS, ...source }));
  }
  const result = envSchema.safeParse(source);
  if (result.success) return withSecret(result.data);
  const issues = result.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
  throw new Error(`Invalid environment variables:\n${issues}`);
}

export const env = parseEnv(process.env);
