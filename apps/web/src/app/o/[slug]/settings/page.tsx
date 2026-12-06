import { can } from "@groundops/permissions";
import type { Metadata } from "next";
import { DeleteOrganizationForm } from "@/components/organizations/delete-organization-form";
import { RemoveMemberForm } from "@/components/organizations/member-forms";
import { OrganizationForm } from "@/components/organizations/organization-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TIMEZONES } from "@/lib/timezones";
import {
  deleteOrganizationAction,
  removeMemberAction,
  updateOrganizationAction,
} from "@/server/actions/organizations";
import { requireOrganizationAccess } from "@/server/session";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage({ params }: PageProps<"/o/[slug]/settings">) {
  const { slug } = await params;
  const access = await requireOrganizationAccess(slug);
  const { organization } = access;
  const canUpdate = can(access, "organization.update");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <Card>
        <CardHeader>
          <CardTitle>Organization profile</CardTitle>
          {!canUpdate && <CardDescription>Only administrators can change these settings.</CardDescription>}
        </CardHeader>
        <CardContent>
          <OrganizationForm
            action={updateOrganizationAction.bind(null, slug)}
            defaultValues={organization}
            timezones={TIMEZONES}
            submitLabel="Save changes"
            disabled={!canUpdate}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Leave organization</CardTitle>
          <CardDescription>You lose access until someone invites you again.</CardDescription>
        </CardHeader>
        <CardContent>
          <RemoveMemberForm
            action={removeMemberAction.bind(null, slug, access.membership.id)}
            label="Leave organization"
          />
        </CardContent>
      </Card>
      {can(access, "organization.delete") && (
        <Card className="border-destructive/40">
          <CardHeader>
            <CardTitle>Delete organization</CardTitle>
            <CardDescription>
              Members lose access immediately. This cannot be undone from the app.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DeleteOrganizationForm action={deleteOrganizationAction.bind(null, slug)} slug={slug} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
