import { getInvitationPreview } from "@groundops/organizations";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AcceptInvitationForm } from "@/components/organizations/accept-invitation-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { acceptInvitationAction } from "@/server/actions/organizations";
import { db } from "@/server/db";
import { getCurrentUser } from "@/server/session";

export const metadata: Metadata = { title: "Invitation", robots: { index: false } };

const UNAVAILABLE = {
  expired: "This invitation has expired. Ask an administrator to send a new one.",
  accepted: "This invitation has already been accepted.",
  revoked: "This invitation was revoked.",
} as const;

export default function InvitationPage({ params }: PageProps<"/invite/[token]">) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-16">
      <Link href="/" className="mb-8 text-lg font-semibold tracking-tight">
        GroundOps
      </Link>
      <div className="w-full max-w-sm">
        <Suspense>
          <Invitation params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function Invitation({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [invitation, user] = await Promise.all([getInvitationPreview(db, token), getCurrentUser()]);

  if (!invitation) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Invitation not found</CardTitle>
          <CardDescription>Check the link in your email, or ask for a new invitation.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const next = encodeURIComponent(`/invite/${token}`);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Join {invitation.organizationName}</CardTitle>
        <CardDescription>
          You&apos;ve been invited as <strong>{invitation.roleName}</strong> ({invitation.email}).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {invitation.status !== "pending" ? (
          <p className="text-sm">{UNAVAILABLE[invitation.status]}</p>
        ) : user ? (
          <>
            {user.email.toLowerCase() !== invitation.email.toLowerCase() && (
              <p className="text-sm text-muted-foreground">
                You&apos;re signed in as {user.email}. Sign in with {invitation.email} to accept.
              </p>
            )}
            <AcceptInvitationForm action={acceptInvitationAction.bind(null, token)} />
          </>
        ) : (
          <div className="grid gap-2">
            <Button asChild>
              <Link href={`/sign-up?next=${next}`}>Create an account</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={`/sign-in?next=${next}`}>Sign in</Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
