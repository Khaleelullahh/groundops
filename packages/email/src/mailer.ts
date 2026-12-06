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
 * SMTP mailer. Without `host`, messages are logged instead of sent. Bodies are only logged outside production,
 * because they contain live verification, password reset and invitation links.
 */
export function createMailer(config: MailerConfig): Mailer {
  if (!config.host) {
    const production = process.env.NODE_ENV === "production";
    return {
      async send(message) {
        if (production) {
          console.warn(`[email] SMTP_HOST is not set; not sending "${message.subject}" to ${message.to}`);
        } else {
          console.info(`[email] to=${message.to} subject=${message.subject}\n${message.text}`);
        }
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
