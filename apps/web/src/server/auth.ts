import "server-only";
import { createAuth } from "@groundops/auth";
import { env } from "@/env";
import { db } from "./db";
import { mailer } from "./mailer";

export const auth = createAuth({ db, mailer, baseURL: env.APP_URL, secret: env.BETTER_AUTH_SECRET });
