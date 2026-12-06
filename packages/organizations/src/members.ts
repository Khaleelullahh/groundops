import type { Database } from "@groundops/database";
import { organizationMembers, roles, users } from "@groundops/database/schema";
import { authorize, type Actor } from "@groundops/permissions";
import { AppError } from "@groundops/shared";
import { and, asc, count, eq, ne } from "drizzle-orm";
import { recordAudit } from "./audit";
import { assertCanGrantRole, getAssignableRole } from "./roles";

type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];

export async function listMembers(db: Database, actor: Actor, organizationId: string) {
  await authorize(db, actor, { organizationId }, "members.read");
  return db
    .select({
      id: organizationMembers.id,
      userId: users.id,
      name: users.name,
      email: users.email,
      status: organizationMembers.status,
      joinedAt: organizationMembers.joinedAt,
      roleId: roles.id,
      roleKey: roles.key,
      roleName: roles.name,
    })
    .from(organizationMembers)
    .innerJoin(users, eq(users.id, organizationMembers.userId))
    .innerJoin(roles, eq(roles.id, organizationMembers.roleId))
    .where(eq(organizationMembers.organizationId, organizationId))
    .orderBy(asc(users.name));
}

async function getMember(tx: Tx, organizationId: string, memberId: string) {
  const [member] = await tx
    .select({ id: organizationMembers.id, userId: organizationMembers.userId, roleKey: roles.key })
    .from(organizationMembers)
    .innerJoin(roles, eq(roles.id, organizationMembers.roleId))
    .where(and(eq(organizationMembers.id, memberId), eq(organizationMembers.organizationId, organizationId)))
    .for("update");
  if (!member) throw new AppError("NOT_FOUND", "Member not found");
  return member;
}

async function assertAnotherOwner(tx: Tx, organizationId: string, memberId: string) {
  const [result] = await tx
    .select({ value: count() })
    .from(organizationMembers)
    .innerJoin(roles, eq(roles.id, organizationMembers.roleId))
    .where(
      and(
        eq(organizationMembers.organizationId, organizationId),
        eq(roles.key, "owner"),
        eq(organizationMembers.status, "active"),
        ne(organizationMembers.id, memberId),
      ),
    );
  if (!result || result.value === 0) {
    throw new AppError("CONFLICT", "An organization must keep at least one owner");
  }
}

export async function changeMemberRole(
  db: Database,
  actor: Actor,
  organizationId: string,
  input: { memberId: string; roleId: string },
) {
  return db.transaction(async (tx) => {
    const access = await authorize(tx, actor, { organizationId }, "members.manage", { lock: true });
    const member = await getMember(tx, organizationId, input.memberId);
    const role = await getAssignableRole(tx, organizationId, input.roleId);
    if (member.roleKey === "owner" && !access.permissions.has("organization.ownership")) {
      throw new AppError("FORBIDDEN", "Only owners can grant or revoke the Owner role");
    }
    await assertCanGrantRole(tx, access.permissions, role.id);
    if (member.roleKey === "owner" && role.key !== "owner") {
      await assertAnotherOwner(tx, organizationId, member.id);
    }
    await tx
      .update(organizationMembers)
      .set({ roleId: role.id })
      .where(
        and(eq(organizationMembers.id, member.id), eq(organizationMembers.organizationId, organizationId)),
      );
    await recordAudit(tx, {
      organizationId,
      actorUserId: actor.userId,
      action: "member.role_changed",
      targetType: "member",
      targetId: member.id,
      metadata: { from: member.roleKey, to: role.key },
    });
  });
}

/** Removes a member (or lets a member leave). Returns true when the actor removed themselves. */
export async function removeMember(db: Database, actor: Actor, organizationId: string, memberId: string) {
  return db.transaction(async (tx) => {
    const access = await authorize(tx, actor, { organizationId }, undefined, { lock: true });
    const member = await getMember(tx, organizationId, memberId);
    const isSelf = member.userId === actor.userId;
    if (!isSelf && !access.permissions.has("members.manage")) {
      throw new AppError("FORBIDDEN", "You do not have permission to remove members");
    }
    if (member.roleKey === "owner") {
      if (!isSelf && !access.permissions.has("organization.ownership")) {
        throw new AppError("FORBIDDEN", "Only owners can remove an owner");
      }
      await assertAnotherOwner(tx, organizationId, member.id);
    }
    await tx
      .delete(organizationMembers)
      .where(
        and(eq(organizationMembers.id, member.id), eq(organizationMembers.organizationId, organizationId)),
      );
    await recordAudit(tx, {
      organizationId,
      actorUserId: actor.userId,
      action: isSelf ? "member.left" : "member.removed",
      targetType: "member",
      targetId: member.id,
    });
    return isSelf;
  });
}
