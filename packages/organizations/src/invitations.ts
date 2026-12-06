import type { Database } from "@groundops/database";
import { invitations, organizationMembers, organizations, roles, users } from "@groundops/database/schema";
import { authorize, type Actor } from "@groundops/permissions";
import { AppError, INVITATION_TTL_MS } from "@groundops/shared";
import { inviteMemberSchema, type InviteMemberInput } from "@groundops/validation";
import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { recordAudit } from "./audit";
import { getAssignableRole } from "./roles";
import { generateToken, hashToken } from "./tokens";

const pending = and(isNull(invitations.acceptedAt), isNull(invitations.revokedAt));

/**
 * Creates an invitation and returns the raw token exactly once (for the email link).
 * Only its SHA-256 hash is stored.
 */
export async function createInvitation(
  db: Database,
  actor: Actor,
  organizationId: string,
  input: InviteMemberInput,
) {
  const access = await authorize(db, actor, { organizationId }, "members.invite");
  const { email, roleId } = inviteMemberSchema.parse(input);
  const token = generateToken();

  const invitation = await db.transaction(async (tx) => {
    const role = await getAssignableRole(tx, organizationId, roleId);
    if (role.key === "owner" && !access.permissions.has("organization.ownership")) {
      throw new AppError("FORBIDDEN", "Only owners can invite owners");
    }
    const [existingMember] = await tx
      .select({ id: organizationMembers.id })
      .from(organizationMembers)
      .innerJoin(users, eq(users.id, organizationMembers.userId))
      .where(and(eq(organizationMembers.organizationId, organizationId), eq(users.email, email)));
    if (existingMember) throw new AppError("CONFLICT", "That person is already a member");

    await tx
      .update(invitations)
      .set({ revokedAt: new Date() })
      .where(and(eq(invitations.organizationId, organizationId), eq(invitations.email, email), pending));
    const [created] = await tx
      .insert(invitations)
      .values({
        organizationId,
        email,
        roleId: role.id,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + INVITATION_TTL_MS),
        invitedBy: actor.userId,
      })
      .returning();
    await recordAudit(tx, {
      organizationId,
      actorUserId: actor.userId,
      action: "invitation.created",
      targetType: "invitation",
      targetId: created!.id,
      metadata: { email, role: role.key },
    });
    return { ...created!, roleName: role.name };
  });

  return { invitation, token, organization: access.organization };
}

export async function listPendingInvitations(db: Database, actor: Actor, organizationId: string) {
  await authorize(db, actor, { organizationId }, "members.read");
  return db
    .select({
      id: invitations.id,
      email: invitations.email,
      roleName: roles.name,
      expiresAt: invitations.expiresAt,
      createdAt: invitations.createdAt,
    })
    .from(invitations)
    .innerJoin(roles, eq(roles.id, invitations.roleId))
    .where(and(eq(invitations.organizationId, organizationId), pending))
    .orderBy(desc(invitations.createdAt));
}

export async function revokeInvitation(
  db: Database,
  actor: Actor,
  organizationId: string,
  invitationId: string,
) {
  await authorize(db, actor, { organizationId }, "members.invite");
  await db.transaction(async (tx) => {
    const [revoked] = await tx
      .update(invitations)
      .set({ revokedAt: new Date() })
      .where(and(eq(invitations.id, invitationId), eq(invitations.organizationId, organizationId), pending))
      .returning({ id: invitations.id });
    if (!revoked) throw new AppError("NOT_FOUND", "Invitation not found");
    await recordAudit(tx, {
      organizationId,
      actorUserId: actor.userId,
      action: "invitation.revoked",
      targetType: "invitation",
      targetId: revoked.id,
    });
  });
}

export type InvitationPreview = {
  status: "pending" | "expired" | "accepted" | "revoked";
  email: string;
  organizationName: string;
  organizationSlug: string;
  roleName: string;
};

/** Public lookup used by the accept page. Returns null for unknown tokens. */
export async function getInvitationPreview(db: Database, token: string): Promise<InvitationPreview | null> {
  const [row] = await db
    .select({
      email: invitations.email,
      expiresAt: invitations.expiresAt,
      acceptedAt: invitations.acceptedAt,
      revokedAt: invitations.revokedAt,
      organizationName: organizations.name,
      organizationSlug: organizations.slug,
      roleName: roles.name,
    })
    .from(invitations)
    .innerJoin(
      organizations,
      and(eq(organizations.id, invitations.organizationId), isNull(organizations.deletedAt)),
    )
    .innerJoin(roles, eq(roles.id, invitations.roleId))
    .where(eq(invitations.tokenHash, hashToken(token)));
  if (!row) return null;
  const status = row.acceptedAt
    ? "accepted"
    : row.revokedAt
      ? "revoked"
      : row.expiresAt <= new Date()
        ? "expired"
        : "pending";
  return { status, ...row };
}

/** Accepts an invitation for the signed-in user. The user's verified email must match the invitation. */
export async function acceptInvitation(db: Database, actor: Actor, token: string) {
  return db.transaction(async (tx) => {
    const [user] = await tx
      .select({ email: users.email, emailVerified: users.emailVerified })
      .from(users)
      .where(eq(users.id, actor.userId));
    if (!user) throw new AppError("UNAUTHENTICATED", "Sign in to accept this invitation");

    const [invitation] = await tx
      .select()
      .from(invitations)
      .innerJoin(
        organizations,
        and(eq(organizations.id, invitations.organizationId), isNull(organizations.deletedAt)),
      )
      .where(and(eq(invitations.tokenHash, hashToken(token)), pending, gt(invitations.expiresAt, new Date())))
      .for("update", { of: invitations });
    if (!invitation) throw new AppError("NOT_FOUND", "This invitation is invalid or has expired");
    const { invitations: invite, organizations: organization } = invitation;

    if (!user.emailVerified || user.email.toLowerCase() !== invite.email.toLowerCase()) {
      throw new AppError("FORBIDDEN", `This invitation was sent to ${invite.email}`);
    }

    const [membership] = await tx
      .insert(organizationMembers)
      .values({ organizationId: invite.organizationId, userId: actor.userId, roleId: invite.roleId })
      .onConflictDoNothing()
      .returning({ id: organizationMembers.id });
    await tx
      .update(invitations)
      .set({ acceptedAt: new Date(), acceptedBy: actor.userId })
      .where(eq(invitations.id, invite.id));
    await tx.update(users).set({ lastOrganizationId: organization.id }).where(eq(users.id, actor.userId));
    if (membership) {
      await recordAudit(tx, {
        organizationId: invite.organizationId,
        actorUserId: actor.userId,
        action: "invitation.accepted",
        targetType: "member",
        targetId: membership.id,
      });
    }
    return organization;
  });
}
