import { afterEach, describe, expect, it, vi } from "vitest";
import { createMailer } from "./mailer";

const message = { to: "a@example.test", subject: "Reset", text: "https://example.test/reset?token=secret" };
const config = { port: 1025, secure: false, from: "GroundOps <no-reply@example.test>" };

describe("createMailer without SMTP", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("fails in production instead of dropping or logging the message", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const log = vi.spyOn(console, "info").mockImplementation(() => {});
    await expect(createMailer(config).send(message)).rejects.toThrow("SMTP_HOST");
    expect(log).not.toHaveBeenCalled();
  });

  it("logs the message in development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const log = vi.spyOn(console, "info").mockImplementation(() => {});
    await createMailer(config).send(message);
    expect(log).toHaveBeenCalledWith(expect.stringContaining(message.text));
  });
});
