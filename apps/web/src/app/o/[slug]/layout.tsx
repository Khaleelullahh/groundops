import { listUserOrganizations } from "@groundops/organizations";
import { can } from "@groundops/permissions";
import Link from "next/link";
import { Suspense } from "react";
import { OrganizationSwitcher } from "@/components/organizations/organization-switcher";
import { SignOutButton } from "@/components/sign-out-button";
import { switchOrganizationAction } from "@/server/actions/organizations";
import { db } from "@/server/db";
import { requireOrganizationAccess } from "@/server/session";

export default function OrganizationLayout({ children, params }: LayoutProps<"/o/[slug]">) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-6 px-4">
          <Suspense fallback={<div className="h-8 w-40" />}>
            <OrganizationHeader params={params} />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>{children}</Suspense>
      </main>
    </div>
  );
}

async function OrganizationHeader({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const access = await requireOrganizationAccess(slug);
  const organizations = await listUserOrganizations(db, access.userId);
  const nav = [
    { href: `/o/${slug}`, label: "Overview", show: true },
    { href: `/o/${slug}/members`, label: "Members", show: can(access, "members.read") },
    { href: `/o/${slug}/settings`, label: "Settings", show: true },
    { href: `/o/${slug}/audit`, label: "Audit log", show: can(access, "audit.read") },
  ];
  return (
    <>
      <OrganizationSwitcher
        current={access.organization}
        organizations={organizations}
        switchAction={switchOrganizationAction}
      />
      <nav className="flex gap-4 text-sm">
        {nav
          .filter((item) => item.show)
          .map((item) => (
            <Link key={item.href} href={item.href} className="text-muted-foreground hover:text-foreground">
              {item.label}
            </Link>
          ))}
      </nav>
      <div className="ml-auto">
        <SignOutButton />
      </div>
    </>
  );
}
