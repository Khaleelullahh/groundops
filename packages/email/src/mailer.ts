import nodemailer from "nodemailer";

export type MailerConfig = {
  host?: string;
  port: number;
  secure: boolean;
  user?: string;
  password?: string;
  from: string;
};

export type EmailMessage = { to: string; subject: string; text: string; html?: string };

export type Mailer = { send(message: EmailMessage): Promise<void> };

/**
 * SMTP mailer. Without `host`, messages are logged instead of sent outside production. In production sending
 * fails instead, so links are never silently dropped and bodies with live links never reach the logs.
 */
export function createMailer(config: MailerConfig): Mailer {
  if (!config.host) {
    const production = process.env.NODE_ENV === "production";
    return {
      async send(message) {
        if (production) throw new Error("Email is not configured: set SMTP_HOST to send email in production");
        console.info(`[email] to=${message.to} subject=${message.subject}\n${message.text}`);
      },
    };
  }
  const transport = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.user ? { user: config.user, pass: config.password } : undefined,
  });
  return {
    async send(message) {
      await transport.sendMail({ from: config.from, ...message });
    },
  };
}
