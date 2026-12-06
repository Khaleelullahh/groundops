import type { Database } from "@groundops/database";
import { auditLogs, users } from "@groundops/database/schema";
import { authorize, type Actor } from "@groundops/permissions";
import { desc, eq } from "drizzle-orm";

type Executor = Pick<Database, "insert">;

export type AuditEntry = {
  organizationId: string;
  actorUserId: string | null;
  action: string;
  targetType?: string;
  targetId?: string;
  metadata?: Record<string, string | number | boolean | null>;
};

export async function recordAudit(db: Executor, entry: AuditEntry) {
  await db.insert(auditLogs).values({ ...entry, metadata: entry.metadata ?? {} });
}

export async function listAuditLogs(db: Database, actor: Actor, organizationId: string, limit = 100) {
  await authorize(db, actor, { organizationId }, "audit.read");
  return db
    .select({
      id: auditLogs.id,
      action: auditLogs.action,
      targetType: auditLogs.targetType,
      targetId: auditLogs.targetId,
      metadata: auditLogs.metadata,
      createdAt: auditLogs.createdAt,
      actorName: users.name,
      actorEmail: users.email,
    })
    .from(auditLogs)
    .leftJoin(users, eq(users.id, auditLogs.actorUserId))
    .where(eq(auditLogs.organizationId, organizationId))
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit);
}
