import { and, eq, inArray, isNull, notInArray, sql } from "drizzle-orm";
import type { Database } from "../client";
import { permissions, rolePermissions, roles } from "../schema";
import { PERMISSION_KEYS, PERMISSIONS, SYSTEM_ROLES } from "./access-control";

/** Idempotently writes permission keys and system roles to the database. */
export async function syncAccessControl(db: Database) {
  await db.transaction(async (tx) => {
    await tx
      .insert(permissions)
      .values(PERMISSION_KEYS.map((key) => ({ key, description: PERMISSIONS[key] })))
      .onConflictDoUpdate({ target: permissions.key, set: { description: sql`excluded.description` } });
    await tx.delete(permissions).where(notInArray(permissions.key, PERMISSION_KEYS));

    const permissionRows = await tx.select().from(permissions);
    const permissionIds = new Map(permissionRows.map((p) => [p.key, p.id]));

    for (const [key, role] of Object.entries(SYSTEM_ROLES)) {
      const [existing] = await tx
        .select({ id: roles.id })
        .from(roles)
        .where(and(isNull(roles.organizationId), eq(roles.key, key)));
      const roleId = existing
        ? (
            await tx
              .update(roles)
              .set({ name: role.name, description: role.description })
              .where(eq(roles.id, existing.id))
              .returning({ id: roles.id })
          )[0]!.id
        : (
            await tx
              .insert(roles)
              .values({ key, name: role.name, description: role.description, isSystem: true })
              .returning({ id: roles.id })
          )[0]!.id;

      const wanted = role.permissions.map((p) => permissionIds.get(p)!);
      await tx
        .delete(rolePermissions)
        .where(and(eq(rolePermissions.roleId, roleId), notInArray(rolePermissions.permissionId, wanted)));
      await tx
        .insert(rolePermissions)
        .values(wanted.map((permissionId) => ({ roleId, permissionId })))
        .onConflictDoNothing();
    }

    const systemKeys = Object.keys(SYSTEM_ROLES);
    const stale = await tx
      .select({ id: roles.id })
      .from(roles)
      .where(and(isNull(roles.organizationId), notInArray(roles.key, systemKeys)));
    if (stale.length) {
      await tx.delete(roles).where(
        inArray(
          roles.id,
          stale.map((r) => r.id),
        ),
      );
    }
  });
}
