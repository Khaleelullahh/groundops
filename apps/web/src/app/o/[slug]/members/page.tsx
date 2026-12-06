import { listAssignableRoles, listMembers, listPendingInvitations } from "@groundops/organizations";
import { can } from "@groundops/permissions";
import type { Metadata } from "next";
import { forbidden } from "next/navigation";
import { InviteMemberForm, MemberRoleForm, RemoveMemberForm } from "@/components/organizations/member-forms";
import { SubmitButton } from "@/components/forms/submit-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  changeMemberRoleAction,
  inviteMemberAction,
  removeMemberAction,
  revokeInvitationAction,
} from "@/server/actions/organizations";
import { db } from "@/server/db";
import { requireOrganizationAccess } from "@/server/session";

export const metadata: Metadata = { title: "Members" };

export default async function MembersPage({ params }: PageProps<"/o/[slug]/members">) {
  const { slug } = await params;
  const access = await requireOrganizationAccess(slug);
  if (!can(access, "members.read")) forbidden();

  const actor = { userId: access.userId };
  const organizationId = access.organization.id;
  const [members, invitations, roles] = await Promise.all([
    listMembers(db, actor, organizationId),
    listPendingInvitations(db, actor, organizationId),
    listAssignableRoles(db, organizationId),
  ]);
  const canManage = can(access, "members.manage");
  const canInvite = can(access, "members.invite");
  const canOwn = can(access, "organization.ownership");
  const grantableRoles = canOwn ? roles : roles.filter((r) => r.key !== "owner");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Members</h1>

      {canInvite && (
        <Card>
          <CardHeader>
            <CardTitle>Invite a member</CardTitle>
          </CardHeader>
          <CardContent>
            <InviteMemberForm action={inviteMemberAction.bind(null, slug)} roles={grantableRoles} />
          </CardContent>
        </Card>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((member) => {
            const isSelf = member.userId === access.userId;
            const editable = canManage && !isSelf && (member.roleKey !== "owner" || canOwn);
            return (
              <TableRow key={member.id}>
                <TableCell>
                  <div className="font-medium">
                    {member.name} {isSelf && <span className="text-muted-foreground">(you)</span>}
                  </div>
                  <div className="text-xs text-muted-foreground">{member.email}</div>
                </TableCell>
                <TableCell>
                  {editable ? (
                    <MemberRoleForm
                      action={changeMemberRoleAction.bind(null, slug, member.id)}
                      roles={grantableRoles}
                      roleId={member.roleId}
                      label={`Role for ${member.name}`}
                    />
                  ) : (
                    <Badge variant="secondary">{member.roleName}</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {(editable || isSelf) && (
                    <div className="flex justify-end">
                      <RemoveMemberForm
                        action={removeMemberAction.bind(null, slug, member.id)}
                        label={isSelf ? "Leave" : "Remove"}
                      />
                    </div>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      {invitations.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Pending invitations</h2>
          <Table>
            <TableBody>
              {invitations.map((invitation) => (
                <TableRow key={invitation.id}>
                  <TableCell>{invitation.email}</TableCell>
                  <TableCell>{invitation.roleName}</TableCell>
                  <TableCell className="text-muted-foreground">
                    Expires {invitation.expiresAt.toISOString().slice(0, 10)}
                  </TableCell>
                  <TableCell className="text-right">
                    {canInvite && (
                      <form action={revokeInvitationAction.bind(null, slug, invitation.id)}>
                        <SubmitButton size="sm" variant="outline">
                          Revoke
                        </SubmitButton>
                      </form>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      )}
    </div>
  );
}
