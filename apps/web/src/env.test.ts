import { describe, expect, it } from "vitest";
import { parseEnv } from "./env";

describe("parseEnv", () => {
  it("parses a valid environment and applies defaults", () => {
    const env = parseEnv({ DATABASE_URL: "postgres://u:p@localhost:5432/db" });
    expect(env.APP_URL).toBe("http://localhost:3000");
    expect(env.SMTP_SECURE).toBe(false);
  });

  it("reports every invalid variable", () => {
    expect(() => parseEnv({ DATABASE_URL: "not-a-url", SMTP_PORT: "abc" })).toThrow(
      /DATABASE_URL[\s\S]*SMTP_PORT/,
    );
  });

  it("requires BETTER_AUTH_SECRET in production only", () => {
    const base = { DATABASE_URL: "postgres://u:p@localhost:5432/db" };
    expect(() => parseEnv({ ...base, NODE_ENV: "production" })).toThrow(/BETTER_AUTH_SECRET/);
    expect(parseEnv(base).BETTER_AUTH_SECRET.length).toBeGreaterThanOrEqual(32);
    expect(() => parseEnv({ ...base, BETTER_AUTH_SECRET: "short" })).toThrow(/BETTER_AUTH_SECRET/);
  });

  it("treats blank values as unset", () => {
    const env = parseEnv({ DATABASE_URL: "postgres://u:p@localhost:5432/db", BETTER_AUTH_SECRET: "" });
    expect(env.BETTER_AUTH_SECRET.length).toBeGreaterThanOrEqual(32);
    const build = parseEnv({
      NEXT_PHASE: "phase-production-build",
      NODE_ENV: "production",
      BETTER_AUTH_SECRET: "",
    });
    expect(build.BETTER_AUTH_SECRET.length).toBeGreaterThanOrEqual(32);
  });

  it("uses placeholders during next build", () => {
    const env = parseEnv({ NEXT_PHASE: "phase-production-build" });
    expect(env.DATABASE_URL).toContain("localhost");
  });
});
