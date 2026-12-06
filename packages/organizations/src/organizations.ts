import type { Database } from "@groundops/database";
import { organizationMembers, organizations, roles, users } from "@groundops/database/schema";
import { authorize, resolveOrganizationAccess, type Actor } from "@groundops/permissions";
import { AppError } from "@groundops/shared";
import {
  createOrganizationSchema,
  updateOrganizationSchema,
  type CreateOrganizationInput,
  type UpdateOrganizationInput,
} from "@groundops/validation";
import { and, asc, eq, isNull } from "drizzle-orm";
import { recordAudit } from "./audit";
import { getSystemRole } from "./roles";

const isUniqueViolation = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  ((error as { code?: string }).code === "23505" ||
    (error as { cause?: { code?: string } }).cause?.code === "23505");

export async function createOrganization(db: Database, actor: Actor, input: CreateOrganizationInput) {
  const data = createOrganizationSchema.parse(input);
  try {
    return await db.transaction(async (tx) => {
      const owner = await getSystemRole(tx, "owner");
      const [organization] = await tx
        .insert(organizations)
        .values({ ...data, createdBy: actor.userId })
        .returning();
      await tx
        .insert(organizationMembers)
        .values({ organizationId: organization!.id, userId: actor.userId, roleId: owner.id });
      await tx.update(users).set({ lastOrganizationId: organization!.id }).where(eq(users.id, actor.userId));
      await recordAudit(tx, {
        organizationId: organization!.id,
        actorUserId: actor.userId,
        action: "organization.created",
        targetType: "organization",
        targetId: organization!.id,
      });
      return organization!;
    });
  } catch (error) {
    if (isUniqueViolation(error)) throw new AppError("CONFLICT", "That URL is already taken");
    throw error;
  }
}

export async function updateOrganization(
  db: Database,
  actor: Actor,
  organizationId: string,
  input: UpdateOrganizationInput,
) {
  const data = updateOrganizationSchema.parse(input);
  return db.transaction(async (tx) => {
    await authorize(tx, actor, { organizationId }, "organization.update", { lock: true });
    const [organization] = await tx
      .update(organizations)
      .set(data)
      .where(eq(organizations.id, organizationId))
      .returning();
    await recordAudit(tx, {
      organizationId,
      actorUserId: actor.userId,
      action: "organization.updated",
      targetType: "organization",
      targetId: organizationId,
    });
    return organization!;
  });
}

export async function deleteOrganization(db: Database, actor: Actor, organizationId: string) {
  await db.transaction(async (tx) => {
    await authorize(tx, actor, { organizationId }, "organization.delete", { lock: true });
    await tx.update(organizations).set({ deletedAt: new Date() }).where(eq(organizations.id, organizationId));
    await recordAudit(tx, {
      organizationId,
      actorUserId: actor.userId,
      action: "organization.deleted",
      targetType: "organization",
      targetId: organizationId,
    });
  });
}

/** Organizations the user is an active member of, for the organization switcher. */
export async function listUserOrganizations(db: Database, userId: string) {
  return db
    .select({
      id: organizations.id,
      name: organizations.name,
      slug: organizations.slug,
      roleName: roles.name,
    })
    .from(organizationMembers)
    .innerJoin(organizations, eq(organizations.id, organizationMembers.organizationId))
    .innerJoin(roles, eq(roles.id, organizationMembers.roleId))
    .where(
      and(
        eq(organizationMembers.userId, userId),
        eq(organizationMembers.status, "active"),
        isNull(organizations.deletedAt),
      ),
    )
    .orderBy(asc(organizations.name));
}

/** Switches the user's default organization after re-validating membership. */
export async function switchOrganization(db: Database, actor: Actor, slug: string) {
  const access = await resolveOrganizationAccess(db, actor, { slug });
  await db
    .update(users)
    .set({ lastOrganizationId: access.organization.id })
    .where(eq(users.id, actor.userId));
  return access.organization;
}

/** The organization to open after sign-in: the last one used if still accessible, else the first. */
export async function getDefaultOrganization(db: Database, userId: string) {
  const [user] = await db
    .select({ lastOrganizationId: users.lastOrganizationId })
    .from(users)
    .where(eq(users.id, userId));
  const memberships = await listUserOrganizations(db, userId);
  return memberships.find((m) => m.id === user?.lastOrganizationId) ?? memberships[0] ?? null;
}
