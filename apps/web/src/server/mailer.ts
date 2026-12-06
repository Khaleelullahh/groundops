import "server-only";
import { createMailer } from "@groundops/email";
import { env } from "@/env";

export const mailer = createMailer({
  host: env.SMTP_HOST || undefined,
  port: env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  user: env.SMTP_USER || undefined,
  password: env.SMTP_PASSWORD || undefined,
  from: env.EMAIL_FROM,
});
