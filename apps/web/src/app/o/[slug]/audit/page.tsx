import { listAuditLogs } from "@groundops/organizations";
import { can } from "@groundops/permissions";
import type { Metadata } from "next";
import { forbidden } from "next/navigation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db } from "@/server/db";
import { requireOrganizationAccess } from "@/server/session";

export const metadata: Metadata = { title: "Audit log" };

export default async function AuditLogPage({ params }: PageProps<"/o/[slug]/audit">) {
  const { slug } = await params;
  const access = await requireOrganizationAccess(slug);
  if (!can(access, "audit.read")) forbidden();
  const entries = await listAuditLogs(db, { userId: access.userId }, access.organization.id);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Audit log</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>When (UTC)</TableHead>
            <TableHead>Actor</TableHead>
            <TableHead>Action</TableHead>
            <TableHead>Details</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => (
            <TableRow key={entry.id}>
              <TableCell className="whitespace-nowrap">
                {entry.createdAt.toISOString().replace("T", " ").slice(0, 19)}
              </TableCell>
              <TableCell>{entry.actorName ?? "System"}</TableCell>
              <TableCell className="font-mono text-xs">{entry.action}</TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {Object.entries(entry.metadata)
                  .map(([key, value]) => `${key}: ${String(value)}`)
                  .join(", ")}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
