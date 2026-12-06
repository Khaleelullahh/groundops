import { ORGANIZATION_TYPE_LABELS } from "@groundops/shared";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireOrganizationAccess } from "@/server/session";

export default async function OrganizationOverviewPage({ params }: PageProps<"/o/[slug]">) {
  const { slug } = await params;
  const { organization, role, permissions } = await requireOrganizationAccess(slug);
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold">{organization.name}</h1>
          <Badge variant="secondary">{role.name}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {ORGANIZATION_TYPE_LABELS[organization.type]} · {organization.timezone}
        </p>
        {organization.description && <p className="max-w-2xl text-sm">{organization.description}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {["Communities", "Events", "Programs"].map((module) => (
          <Card key={module}>
            <CardHeader>
              <CardTitle>{module}</CardTitle>
              <CardDescription>Coming in a later release.</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Your role grants {permissions.size} permissions.</p>
    </div>
  );
}
