import type { Database } from "@groundops/database";
import { accounts, sessions, users, verifications } from "@groundops/database/schema";
import { resetPasswordMessage, verifyEmailMessage, type Mailer } from "@groundops/email";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

export type AuthConfig = {
  db: Database;
  mailer: Mailer;
  baseURL: string;
  secret: string;
};

export function createAuth({ db, mailer, baseURL, secret }: AuthConfig) {
  return betterAuth({
    appName: "GroundOps",
    baseURL,
    secret,
    database: drizzleAdapter(db, {
      provider: "pg",
      usePlural: true,
      schema: { users, sessions, accounts, verifications },
    }),
    advanced: {
      database: { generateId: "uuid" },
      cookiePrefix: "groundops",
    },
    user: { fields: { image: "avatarUrl" } },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      revokeSessionsOnPasswordReset: true,
      async sendResetPassword({ user, url }) {
        await mailer.send(resetPasswordMessage(user, url));
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: true,
      autoSignInAfterVerification: true,
      async sendVerificationEmail({ user, url }) {
        await mailer.send(verifyEmailMessage(user, url));
      },
    },
    rateLimit: { enabled: process.env.NODE_ENV === "production" },
    plugins: [nextCookies()],
  });
}

export type Auth = ReturnType<typeof createAuth>;
export type AuthSession = Auth["$Infer"]["Session"];
