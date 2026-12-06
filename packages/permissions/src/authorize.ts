import { type Database, type PermissionKey } from "@groundops/database";
import {
  organizationMembers,
  organizations,
  permissions,
  rolePermissions,
  roles,
} from "@groundops/database/schema";
import { AppError } from "@groundops/shared";
import { and, eq, isNull } from "drizzle-orm";

export type Actor = { userId: string };

export type OrganizationRef = { organizationId: string } | { slug: string };

/** A database handle or transaction. */
export type Executor = Pick<Database, "select">;

export type AccessOptions = {
  /**
   * Locks the actor's membership row (`FOR SHARE`) until the surrounding transaction ends, so a
   * concurrent role change or removal cannot revoke access between this check and the write.
   */
  lock?: boolean;
};

export type OrganizationAccess = {
  userId: string;
  organization: typeof organizations.$inferSelect;
  membership: typeof organizationMembers.$inferSelect;
  role: Pick<typeof roles.$inferSelect, "id" | "key" | "name">;
  permissions: ReadonlySet<PermissionKey>;
};

/**
 * Resolves the actor's active membership in an organization and loads their permission keys from the
 * database. Throws `NOT_FOUND` when the organization does not exist, is deleted, or the actor is not an
 * active member, so callers cannot probe for other organizations.
 */
export async function resolveOrganizationAccess(
  db: Executor,
  actor: Actor,
  ref: OrganizationRef,
  options: AccessOptions = {},
): Promise<OrganizationAccess> {
  const orgFilter =
    "slug" in ref ? eq(organizations.slug, ref.slug) : eq(organizations.id, ref.organizationId);

  if (options.lock) {
    // Lock first, then read with a fresh snapshot, so the check sees any role change that committed meanwhile.
    await db
      .select({ id: organizationMembers.id })
      .from(organizationMembers)
      .innerJoin(organizations, eq(organizations.id, organizationMembers.organizationId))
      .where(and(orgFilter, eq(organizationMembers.userId, actor.userId)))
      .for("share", { of: organizationMembers });
  }

  const [row] = await db
    .select({ organization: organizations, membership: organizationMembers, role: roles })
    .from(organizations)
    .innerJoin(
      organizationMembers,
      and(
        eq(organizationMembers.organizationId, organizations.id),
        eq(organizationMembers.userId, actor.userId),
        eq(organizationMembers.status, "active"),
      ),
    )
    .innerJoin(roles, eq(roles.id, organizationMembers.roleId))
    .where(and(orgFilter, isNull(organizations.deletedAt)))
    .limit(1);

  if (!row) throw new AppError("NOT_FOUND", "Organization not found");

  const keys = await db
    .select({ key: permissions.key })
    .from(rolePermissions)
    .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
    .where(eq(rolePermissions.roleId, row.role.id));

  return {
    userId: actor.userId,
    organization: row.organization,
    membership: row.membership,
    role: { id: row.role.id, key: row.role.key, name: row.role.name },
    permissions: new Set(keys.map((k) => k.key as PermissionKey)),
  };
}

export function can(access: OrganizationAccess, permission: PermissionKey | readonly PermissionKey[]) {
  const required = typeof permission === "string" ? [permission] : permission;
  return required.every((p) => access.permissions.has(p));
}

export function assertCan(access: OrganizationAccess, permission: PermissionKey | readonly PermissionKey[]) {
  if (!can(access, permission)) {
    throw new AppError("FORBIDDEN", "You do not have permission to perform this action");
  }
}

/**
 * The single entry point every organization-owned operation must call: verifies membership, then the
 * required permission(s).
 */
export async function authorize(
  db: Executor,
  actor: Actor,
  ref: OrganizationRef,
  permission?: PermissionKey | readonly PermissionKey[],
  options?: AccessOptions,
): Promise<OrganizationAccess> {
  const access = await resolveOrganizationAccess(db, actor, ref, options);
  if (permission) assertCan(access, permission);
  return access;
}
