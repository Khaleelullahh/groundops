import "server-only";
import { resolveOrganizationAccess, type OrganizationAccess } from "@groundops/permissions";
import { isAppError } from "@groundops/shared";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { REQUEST_PATH_HEADER } from "@/lib/request-path";
import { auth } from "./auth";
import { db } from "./db";

export type CurrentUser = { id: string; name: string; email: string };

/** Validates the session cookie against the database. Returns null when signed out. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { id, name, email } = session.user;
  return { id, name, email };
});

export async function requireUser(next?: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(next ? `/sign-in?next=${encodeURIComponent(next)}` : "/sign-in");
  return user;
}

/** Resolves the signed-in user's access to an organization; renders 404 for non-members. */
export const requireOrganizationAccess = cache(async (slug: string): Promise<OrganizationAccess> => {
  const requestedPath = (await headers()).get(REQUEST_PATH_HEADER);
  const home = `/o/${slug}`;
  const user = await requireUser(requestedPath?.startsWith(home) ? requestedPath : home);
  try {
    return await resolveOrganizationAccess(db, { userId: user.id }, { slug });
  } catch (error) {
    if (isAppError(error) && error.code === "NOT_FOUND") notFound();
    throw error;
  }
});
