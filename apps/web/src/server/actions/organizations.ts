"use server";

import {
  createInvitation,
  createOrganization,
  deleteOrganization,
  acceptInvitation,
  changeMemberRole,
  removeMember,
  revokeInvitation,
  switchOrganization,
  updateOrganization,
} from "@groundops/organizations";
import { invitationMessage } from "@groundops/email";
import { resolveOrganizationAccess } from "@groundops/permissions";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { env } from "@/env";
import { toActionState, type ActionState } from "../action-result";
import { db } from "../db";
import { mailer } from "../mailer";
import { requireUser } from "../session";

const text = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
};

const profileFields = (form: FormData) => ({
  name: text(form, "name"),
  type: text(form, "type") as never,
  description: text(form, "description"),
  website: text(form, "website"),
  country: text(form, "country"),
  timezone: text(form, "timezone"),
});

/** Resolves the organization from the URL slug; membership is re-validated by every service call. */
async function organizationIdFor(userId: string, slug: string) {
  const access = await resolveOrganizationAccess(db, { userId }, { slug });
  return access.organization.id;
}

export async function createOrganizationAction(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser();
  let slug: string;
  try {
    const organization = await createOrganization(
      db,
      { userId: user.id },
      {
        ...profileFields(form),
        slug: text(form, "slug"),
      },
    );
    slug = organization.slug;
  } catch (error) {
    return toActionState(error);
  }
  redirect(`/o/${slug}`);
}

export async function updateOrganizationAction(
  slug: string,
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  try {
    const organizationId = await organizationIdFor(user.id, slug);
    await updateOrganization(db, { userId: user.id }, organizationId, profileFields(form));
  } catch (error) {
    return toActionState(error);
  }
  refresh();
  return { success: "Organization updated." };
}

export async function deleteOrganizationAction(
  slug: string,
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  if (text(form, "confirm") !== slug) return { error: `Type "${slug}" to confirm.` };
  try {
    const organizationId = await organizationIdFor(user.id, slug);
    await deleteOrganization(db, { userId: user.id }, organizationId);
  } catch (error) {
    return toActionState(error);
  }
  redirect("/dashboard");
}

export async function switchOrganizationAction(slug: string) {
  const user = await requireUser();
  const organization = await switchOrganization(db, { userId: user.id }, slug);
  redirect(`/o/${organization.slug}`);
}

export async function inviteMemberAction(slug: string, _: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser();
  try {
    const organizationId = await organizationIdFor(user.id, slug);
    const { invitation, token, organization } = await createInvitation(
      db,
      { userId: user.id },
      organizationId,
      {
        email: text(form, "email"),
        roleId: text(form, "roleId"),
      },
    );
    await mailer.send(
      invitationMessage({
        to: invitation.email,
        organizationName: organization.name,
        inviterName: user.name,
        roleName: invitation.roleName,
        url: new URL(`/invite/${token}`, env.APP_URL).toString(),
      }),
    );
    refresh();
    return { success: `Invitation sent to ${invitation.email}.` };
  } catch (error) {
    return toActionState(error);
  }
}

export async function revokeInvitationAction(slug: string, invitationId: string) {
  const user = await requireUser();
  const organizationId = await organizationIdFor(user.id, slug);
  await revokeInvitation(db, { userId: user.id }, organizationId, invitationId);
  refresh();
}

export async function changeMemberRoleAction(
  slug: string,
  memberId: string,
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  try {
    const organizationId = await organizationIdFor(user.id, slug);
    await changeMemberRole(db, { userId: user.id }, organizationId, {
      memberId,
      roleId: text(form, "roleId"),
    });
  } catch (error) {
    return toActionState(error);
  }
  refresh();
  return { success: "Role updated." };
}

export async function removeMemberAction(
  slug: string,
  memberId: string,
  _: ActionState,
): Promise<ActionState> {
  const user = await requireUser();
  let leftOrganization = false;
  try {
    const organizationId = await organizationIdFor(user.id, slug);
    leftOrganization = await removeMember(db, { userId: user.id }, organizationId, memberId);
  } catch (error) {
    return toActionState(error);
  }
  if (leftOrganization) redirect("/dashboard");
  refresh();
  return undefined;
}

export async function acceptInvitationAction(token: string, _: ActionState): Promise<ActionState> {
  const user = await requireUser(`/invite/${token}`);
  let slug: string;
  try {
    const organization = await acceptInvitation(db, { userId: user.id }, token);
    slug = organization.slug;
  } catch (error) {
    return toActionState(error);
  }
  redirect(`/o/${slug}`);
}
