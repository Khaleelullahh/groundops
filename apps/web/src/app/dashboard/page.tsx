import { getDefaultOrganization } from "@groundops/organizations";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/server/db";
import { requireUser } from "@/server/session";

export default function DashboardPage() {
  return (
    <Suspense>
      <RedirectToOrganization />
    </Suspense>
  );
}

async function RedirectToOrganization(): Promise<never> {
  const user = await requireUser("/dashboard");
  const organization = await getDefaultOrganization(db, user.id);
  redirect(organization ? `/o/${organization.slug}` : "/onboarding");
}
