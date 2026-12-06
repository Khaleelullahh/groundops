import type { Database } from "@groundops/database";
import { permissions, rolePermissions, roles } from "@groundops/database/schema";
import { AppError } from "@groundops/shared";
import { and, asc, eq, isNull, or } from "drizzle-orm";

type Executor = Pick<Database, "select">;

/** Roles assignable within an organization: system roles plus the organization's custom roles. */
export function assignableRolesFilter(organizationId: string) {
  return or(isNull(roles.organizationId), eq(roles.organizationId, organizationId));
}

export async function listAssignableRoles(db: Executor, organizationId: string) {
  return db
    .select({ id: roles.id, key: roles.key, name: roles.name, description: roles.description })
    .from(roles)
    .where(assignableRolesFilter(organizationId))
    .orderBy(asc(roles.createdAt));
}

/** Assignable roles the actor may grant, i.e. those whose permissions are all in `granted`. */
export async function listGrantableRoles(db: Executor, organizationId: string, granted: ReadonlySet<string>) {
  const [assignable, grants] = await Promise.all([
    listAssignableRoles(db, organizationId),
    db
      .select({ roleId: rolePermissions.roleId, key: permissions.key })
      .from(rolePermissions)
      .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
      .innerJoin(roles, eq(roles.id, rolePermissions.roleId))
      .where(assignableRolesFilter(organizationId)),
  ]);
  const ungrantable = new Set(grants.filter(({ key }) => !granted.has(key)).map(({ roleId }) => roleId));
  return assignable.filter((role) => !ungrantable.has(role.id));
}

export async function getAssignableRole(db: Executor, organizationId: string, roleId: string) {
  const [role] = await db
    .select({ id: roles.id, key: roles.key, name: roles.name })
    .from(roles)
    .where(and(eq(roles.id, roleId), assignableRolesFilter(organizationId)));
  if (!role) throw new AppError("VALIDATION", "Unknown role");
  return role;
}

export async function getSystemRole(db: Executor, key: string) {
  const [role] = await db
    .select({ id: roles.id, key: roles.key, name: roles.name })
    .from(roles)
    .where(and(isNull(roles.organizationId), eq(roles.key, key)));
  if (!role) throw new Error(`System role "${key}" is missing. Run "pnpm db:migrate".`);
  return role;
}

/** Prevents privilege escalation: a role can only be granted by someone who holds all of its permissions. */
export async function assertCanGrantRole(db: Executor, granted: ReadonlySet<string>, roleId: string) {
  const rows = await db
    .select({ key: permissions.key })
    .from(rolePermissions)
    .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
    .where(eq(rolePermissions.roleId, roleId));
  if (rows.some(({ key }) => !granted.has(key))) {
    throw new AppError("FORBIDDEN", "You can't grant a role with permissions you don't have");
  }
}
