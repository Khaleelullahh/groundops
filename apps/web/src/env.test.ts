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

  it("uses placeholders during next build", () => {
    const env = parseEnv({ NEXT_PHASE: "phase-production-build" });
    expect(env.DATABASE_URL).toContain("localhost");
  });
});
