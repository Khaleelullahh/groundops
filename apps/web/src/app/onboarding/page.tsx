import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OrganizationForm } from "@/components/organizations/organization-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TIMEZONES } from "@/lib/timezones";
import { createOrganizationAction } from "@/server/actions/organizations";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Create an organization" };

export default function OnboardingPage() {
  return (
    <main className="flex flex-1 flex-col items-center px-4 py-16">
      <Link href="/" className="mb-8 text-lg font-semibold tracking-tight">
        GroundOps
      </Link>
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>Create your organization</CardTitle>
          <CardDescription>
            An organization is the workspace for your community: members, events, programs and reports live
            inside it.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense>
            <OnboardingForm />
          </Suspense>
        </CardContent>
      </Card>
    </main>
  );
}

async function OnboardingForm() {
  await requireUser("/onboarding");
  return (
    <OrganizationForm
      action={createOrganizationAction}
      timezones={TIMEZONES}
      withSlug
      submitLabel="Create organization"
    />
  );
}
