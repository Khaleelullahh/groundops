import { randomUUID } from "node:crypto";
import { createDatabase } from "@groundops/database";
import { auditLogs, invitations, organizationMembers, roles, users } from "@groundops/database/schema";
import { authorize, resolveOrganizationAccess, type Actor } from "@groundops/permissions";
import { AppError } from "@groundops/shared";
import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  acceptInvitation,
  changeMemberRole,
  createInvitation,
  createOrganization,
  deleteOrganization,
  getSystemRole,
  listAuditLogs,
  listGrantableRoles,
  listMembers,
  listPendingInvitations,
  removeMember,
  revokeInvitation,
  switchOrganization,
  updateOrganization,
} from "./index";

const { db, pool } = createDatabase(process.env.TEST_DATABASE_URL!);
const suffix = randomUUID().slice(0, 8);

async function createUser(name: string): Promise<Actor & { email: string }> {
  const email = `${name.toLowerCase()}-${suffix}@example.test`;
  const [user] = await db.insert(users).values({ name, email, emailVerified: true }).returning();
  return { userId: user!.id, email };
}

const profile = (name: string, slug: string) => ({
  name,
  slug: `${slug}-${suffix}`,
  type: "developer_community" as const,
  timezone: "Africa/Lagos",
});

async function rejectsWith(promise: Promise<unknown>, code: AppError["code"]) {
  const error = await promise.then(
    () => null,
    (e: unknown) => e,
  );
  expect(error).toBeInstanceOf(AppError);
  expect((error as AppError).code).toBe(code);
}

let ownerA: Actor & { email: string };
let ownerB: Actor & { email: string };
let memberA: Actor & { email: string };
let orgA: { id: string; slug: string };
let orgB: { id: string; slug: string };
let memberRoleId: string;
let memberAMembershipId: string;
let ownerBMembershipId: string;
let orgBInvitationId: string;

beforeAll(async () => {
  ownerA = await createUser("OwnerA");
  ownerB = await createUser("OwnerB");
  memberA = await createUser("MemberA");
  orgA = await createOrganization(db, ownerA, profile("Org A", "org-a"));
  orgB = await createOrganization(db, ownerB, profile("Org B", "org-b"));
  memberRoleId = (await getSystemRole(db, "member")).id;

  const [membership] = await db
    .insert(organizationMembers)
    .values({ organizationId: orgA.id, userId: memberA.userId, roleId: memberRoleId })
    .returning();
  memberAMembershipId = membership!.id;
  const [ownerBMembership] = await db
    .select()
    .from(organizationMembers)
    .where(eq(organizationMembers.organizationId, orgB.id));
  ownerBMembershipId = ownerBMembership!.id;
  const { invitation } = await createInvitation(db, ownerB, orgB.id, {
    email: `guest-${suffix}@example.test`,
    roleId: memberRoleId,
  });
  orgBInvitationId = invitation.id;
});

afterAll(async () => {
  await pool.end();
});

describe("cross-organization isolation", () => {
  it("lets each owner access their own organization", async () => {
    const access = await authorize(db, ownerA, { organizationId: orgA.id }, "members.manage");
    expect(access.role.key).toBe("owner");
    expect(await listMembers(db, ownerA, orgA.id)).toHaveLength(2);
  });

  it("hides another organization's existence by ID and by slug", async () => {
    await rejectsWith(resolveOrganizationAccess(db, ownerA, { organizationId: orgB.id }), "NOT_FOUND");
    await rejectsWith(resolveOrganizationAccess(db, ownerA, { slug: orgB.slug }), "NOT_FOUND");
  });

  it("rejects reading another organization's members, invitations and audit log", async () => {
    await rejectsWith(listMembers(db, ownerA, orgB.id), "NOT_FOUND");
    await rejectsWith(listPendingInvitations(db, ownerA, orgB.id), "NOT_FOUND");
    await rejectsWith(listAuditLogs(db, ownerA, orgB.id), "NOT_FOUND");
  });

  it("rejects changing another organization's settings or deleting it", async () => {
    await rejectsWith(
      updateOrganization(db, ownerA, orgB.id, { ...profile("Hijacked", "x"), description: null }),
      "NOT_FOUND",
    );
    await rejectsWith(deleteOrganization(db, ownerA, orgB.id), "NOT_FOUND");
  });

  it("rejects inviting into, or revoking invitations of, another organization", async () => {
    await rejectsWith(
      createInvitation(db, ownerA, orgB.id, { email: `x-${suffix}@example.test`, roleId: memberRoleId }),
      "NOT_FOUND",
    );
    await rejectsWith(revokeInvitation(db, ownerA, orgA.id, orgBInvitationId), "NOT_FOUND");
    await rejectsWith(revokeInvitation(db, ownerA, orgB.id, orgBInvitationId), "NOT_FOUND");
  });

  it("rejects managing another organization's members through your own organization", async () => {
    await rejectsWith(
      changeMemberRole(db, ownerA, orgA.id, { memberId: ownerBMembershipId, roleId: memberRoleId }),
      "NOT_FOUND",
    );
    await rejectsWith(removeMember(db, ownerA, orgA.id, ownerBMembershipId), "NOT_FOUND");
    const [stillThere] = await db
      .select()
      .from(organizationMembers)
      .where(eq(organizationMembers.id, ownerBMembershipId));
    expect(stillThere?.roleId).not.toBe(memberRoleId);
  });

  it("rejects switching to an organization you are not a member of", async () => {
    await rejectsWith(switchOrganization(db, ownerA, orgB.slug), "NOT_FOUND");
    expect((await switchOrganization(db, ownerA, orgA.slug)).id).toBe(orgA.id);
  });

  it("rejects assigning another organization's custom role, in the service and in the database", async () => {
    const [customRole] = await db
      .insert(roles)
      .values({ organizationId: orgB.id, key: `custom-${suffix}`, name: "Org B custom", isSystem: false })
      .returning();
    await rejectsWith(
      changeMemberRole(db, ownerA, orgA.id, { memberId: memberAMembershipId, roleId: customRole!.id }),
      "VALIDATION",
    );
    await expect(
      db
        .update(organizationMembers)
        .set({ roleId: customRole!.id })
        .where(eq(organizationMembers.id, memberAMembershipId)),
    ).rejects.toThrow();
  });

  it("only lists audit entries of the requested organization", async () => {
    const entries = await listAuditLogs(db, ownerA, orgA.id);
    expect(entries.length).toBeGreaterThan(0);
    const rows = await db.select().from(auditLogs).where(eq(auditLogs.organizationId, orgB.id));
    const leaked = entries.filter((entry) => rows.some((row) => row.id === entry.id));
    expect(leaked).toHaveLength(0);
  });
});

describe("permissions within an organization", () => {
  it("rejects member-level users from administrative actions", async () => {
    await rejectsWith(listMembers(db, memberA, orgA.id), "FORBIDDEN");
    await rejectsWith(updateOrganization(db, memberA, orgA.id, profile("Renamed", "x")), "FORBIDDEN");
    await rejectsWith(
      createInvitation(db, memberA, orgA.id, { email: `y-${suffix}@example.test`, roleId: memberRoleId }),
      "FORBIDDEN",
    );
    await rejectsWith(listAuditLogs(db, memberA, orgA.id), "FORBIDDEN");
  });

  it("rejects granting a role with permissions the actor does not hold", async () => {
    const manager = await createUser("Manager");
    const managerRole = await getSystemRole(db, "community_manager");
    const adminRole = await getSystemRole(db, "administrator");
    await db
      .insert(organizationMembers)
      .values({ organizationId: orgA.id, userId: manager.userId, roleId: managerRole.id });
    await rejectsWith(
      createInvitation(db, manager, orgA.id, { email: `admin-${suffix}@example.test`, roleId: adminRole.id }),
      "FORBIDDEN",
    );
    const { invitation } = await createInvitation(db, manager, orgA.id, {
      email: `peer-${suffix}@example.test`,
      roleId: memberRoleId,
    });
    expect(invitation.roleId).toBe(memberRoleId);

    const managerAccess = await resolveOrganizationAccess(db, manager, { organizationId: orgA.id });
    const grantable = (await listGrantableRoles(db, orgA.id, managerAccess.permissions)).map((r) => r.key);
    expect(grantable).toContain("member");
    expect(grantable).toContain("community_manager");
    expect(grantable).not.toContain("administrator");
    expect(grantable).not.toContain("owner");
  });

  it("keeps at least one owner", async () => {
    const [ownerMembership] = await db
      .select()
      .from(organizationMembers)
      .where(eq(organizationMembers.userId, ownerA.userId));
    await rejectsWith(
      changeMemberRole(db, ownerA, orgA.id, { memberId: ownerMembership!.id, roleId: memberRoleId }),
      "CONFLICT",
    );
    await rejectsWith(removeMember(db, ownerA, orgA.id, ownerMembership!.id), "CONFLICT");
  });

  it("re-checks permissions against role changes that commit while a deletion is pending", async () => {
    const founder = await createUser("Founder");
    const coOwner = await createUser("CoOwner");
    const org = await createOrganization(db, founder, profile("Org Race", "org-race"));
    const ownerRole = await getSystemRole(db, "owner");
    const [coOwnerMembership] = await db
      .insert(organizationMembers)
      .values({ organizationId: org.id, userId: coOwner.userId, roleId: ownerRole.id })
      .returning();

    let releaseDemotion!: () => void;
    let demoted!: () => void;
    const demotedSignal = new Promise<void>((resolve) => (demoted = resolve));
    const demotion = db.transaction(async (tx) => {
      await tx
        .update(organizationMembers)
        .set({ roleId: memberRoleId })
        .where(eq(organizationMembers.id, coOwnerMembership!.id));
      demoted();
      await new Promise<void>((resolve) => (releaseDemotion = resolve));
    });
    await demotedSignal;
    const deletion = deleteOrganization(db, coOwner, org.id);
    await new Promise((resolve) => setTimeout(resolve, 100));
    releaseDemotion();
    await demotion;
    await rejectsWith(deletion, "FORBIDDEN");
    await expect(resolveOrganizationAccess(db, founder, { organizationId: org.id })).resolves.toBeTruthy();
  });

  it("revokes access as soon as a membership is suspended", async () => {
    const outsider = await createUser("Suspended");
    await db.insert(organizationMembers).values({
      organizationId: orgA.id,
      userId: outsider.userId,
      roleId: memberRoleId,
      status: "suspended",
    });
    await rejectsWith(resolveOrganizationAccess(db, outsider, { organizationId: orgA.id }), "NOT_FOUND");
  });
});

describe("invitations", () => {
  it("stores only a hash of the token and accepts it for the invited email", async () => {
    const invitee = await createUser("Invitee");
    const { invitation, token } = await createInvitation(db, ownerA, orgA.id, {
      email: invitee.email,
      roleId: memberRoleId,
    });
    const [stored] = await db.select().from(invitations).where(eq(invitations.id, invitation.id));
    expect(stored!.tokenHash).not.toBe(token);
    expect(stored!.tokenHash).toMatch(/^[0-9a-f]{64}$/);
    const [{ matches }] = (
      await db.execute<{ matches: number }>(
        sql`select count(*)::int as matches from invitations where token_hash = ${token}`,
      )
    ).rows as [{ matches: number }];
    expect(matches).toBe(0);

    await rejectsWith(acceptInvitation(db, ownerB, token), "FORBIDDEN");
    const organization = await acceptInvitation(db, invitee, token);
    expect(organization.id).toBe(orgA.id);
    await rejectsWith(acceptInvitation(db, invitee, token), "NOT_FOUND");
  });

  it("rejects expired and revoked invitations", async () => {
    const invitee = await createUser("Late");
    const { invitation, token } = await createInvitation(db, ownerA, orgA.id, {
      email: invitee.email,
      roleId: memberRoleId,
    });
    await db
      .update(invitations)
      .set({ expiresAt: new Date(Date.now() - 1000) })
      .where(eq(invitations.id, invitation.id));
    await rejectsWith(acceptInvitation(db, invitee, token), "NOT_FOUND");

    const second = await createInvitation(db, ownerA, orgA.id, {
      email: invitee.email,
      roleId: memberRoleId,
    });
    await revokeInvitation(db, ownerA, orgA.id, second.invitation.id);
    await rejectsWith(acceptInvitation(db, invitee, second.token), "NOT_FOUND");
  });
});

describe("audit log", () => {
  it("is append-only", async () => {
    await expect(
      db.update(auditLogs).set({ action: "tampered" }).where(eq(auditLogs.organizationId, orgA.id)),
    ).rejects.toThrow();
    await expect(db.delete(auditLogs).where(eq(auditLogs.organizationId, orgA.id))).rejects.toThrow();
  });
});
