import { ORGANIZATION_TYPES, type OrganizationType } from "@groundops/shared";
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  jsonb,
  pgTable,
  primaryKey,
  text,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { citext, createdAt, id, timestamptz, updatedAt } from "./columns";

export { ORGANIZATION_TYPES, type OrganizationType };

export type OrganizationSettings = Record<string, never>;

export const organizations = pgTable(
  "organizations",
  {
    id: id(),
    name: text().notNull(),
    slug: text().notNull(),
    type: text().$type<OrganizationType>().notNull().default("developer_community"),
    description: text(),
    logoUrl: text(),
    website: text(),
    country: text(),
    timezone: text().notNull().default("UTC"),
    settings: jsonb().$type<OrganizationSettings>().notNull().default({}),
    createdBy: uuid().references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: timestamptz(),
  },
  (t) => [
    uniqueIndex().on(t.slug),
    check(
      "organizations_type_check",
      sql`${t.type} in (${sql.raw(ORGANIZATION_TYPES.map((v) => `'${v}'`).join(", "))})`,
    ),
    check("organizations_slug_format_check", sql`${t.slug} ~ '^[a-z0-9][a-z0-9-]{1,46}[a-z0-9]$'`),
  ],
);

/** System roles have a null `organization_id`; custom roles belong to exactly one organization. */
export const roles = pgTable(
  "roles",
  {
    id: id(),
    organizationId: uuid().references(() => organizations.id, { onDelete: "cascade" }),
    key: text().notNull(),
    name: text().notNull(),
    description: text(),
    isSystem: boolean().notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex("roles_system_key_uidx")
      .on(t.key)
      .where(sql`${t.organizationId} is null`),
    uniqueIndex("roles_organization_key_uidx")
      .on(t.organizationId, t.key)
      .where(sql`${t.organizationId} is not null`),
    check("roles_system_scope_check", sql`${t.isSystem} = (${t.organizationId} is null)`),
  ],
);

export const permissions = pgTable("permissions", {
  id: id(),
  key: text().notNull().unique(),
  description: text().notNull(),
});

export const rolePermissions = pgTable(
  "role_permissions",
  {
    roleId: uuid()
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    permissionId: uuid()
      .notNull()
      .references(() => permissions.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.roleId, t.permissionId] }), index().on(t.permissionId)],
);

export const MEMBER_STATUSES = ["active", "suspended"] as const;
export type MemberStatus = (typeof MEMBER_STATUSES)[number];

export const organizationMembers = pgTable(
  "organization_members",
  {
    id: id(),
    organizationId: uuid()
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    roleId: uuid()
      .notNull()
      .references(() => roles.id, { onDelete: "restrict" }),
    status: text().$type<MemberStatus>().notNull().default("active"),
    joinedAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex().on(t.organizationId, t.userId),
    index().on(t.userId),
    index().on(t.roleId),
    check("organization_members_status_check", sql`${t.status} in ('active', 'suspended')`),
  ],
);

export const invitations = pgTable(
  "invitations",
  {
    id: id(),
    organizationId: uuid()
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    email: citext().notNull(),
    roleId: uuid()
      .notNull()
      .references(() => roles.id, { onDelete: "restrict" }),
    /** SHA-256 of the token sent by email; the raw token is never stored. */
    tokenHash: text().notNull().unique(),
    expiresAt: timestamptz().notNull(),
    acceptedAt: timestamptz(),
    acceptedBy: uuid().references(() => users.id, { onDelete: "set null" }),
    revokedAt: timestamptz(),
    invitedBy: uuid().references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [
    index().on(t.organizationId),
    uniqueIndex("invitations_pending_email_uidx")
      .on(t.organizationId, t.email)
      .where(sql`${t.acceptedAt} is null and ${t.revokedAt} is null`),
  ],
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: id(),
    organizationId: uuid()
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    actorUserId: uuid().references(() => users.id, { onDelete: "set null" }),
    action: text().notNull(),
    targetType: text(),
    targetId: uuid(),
    metadata: jsonb().$type<Record<string, string | number | boolean | null>>().notNull().default({}),
    createdAt: createdAt(),
  },
  (t) => [index().on(t.organizationId, t.createdAt)],
);
