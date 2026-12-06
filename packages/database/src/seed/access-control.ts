/**
 * Permission keys and system roles. This is the source of truth that `syncAccessControl` writes to the
 * `permissions`, `roles` and `role_permissions` tables. Authorization reads the tables, so custom
 * organization roles work without code changes.
 */
export const PERMISSIONS = {
  "organization.update": "Edit organization profile and settings",
  "organization.delete": "Delete the organization",
  "organization.ownership": "Grant or revoke the Owner role",
  "members.read": "View organization members",
  "members.invite": "Invite people to the organization",
  "members.manage": "Change member roles and remove members",
  "roles.manage": "Create and edit custom roles",
  "audit.read": "View the organization audit log",
  "communities.read": "View communities and chapters",
  "communities.manage": "Create and manage communities",
  "chapters.manage": "Manage chapter operations",
  "contacts.read": "View community member profiles (CRM)",
  "contacts.manage": "Create, edit, import and tag community members",
  "events.read": "View events",
  "events.manage": "Create and manage events",
  "registrations.read": "View event registrations",
  "registrations.manage": "Approve, cancel and edit registrations",
  "checkins.manage": "Check in attendees",
  "programs.read": "View programs and cohorts",
  "programs.manage": "Create and manage programs and cohorts",
  "partnerships.read": "View partners and sponsorships",
  "partnerships.manage": "Manage partners, sponsorships and deliverables",
  "sponsorships.financials.read": "View sponsorship financial details",
  "analytics.read": "View analytics dashboards",
  "reports.read": "View and download reports",
  "reports.generate": "Generate reports",
  "integrations.manage": "Manage API keys, webhooks and integrations",
} as const satisfies Record<string, string>;

export type PermissionKey = keyof typeof PERMISSIONS;

export const PERMISSION_KEYS = Object.keys(PERMISSIONS) as PermissionKey[];

const allExcept = (...excluded: PermissionKey[]) => PERMISSION_KEYS.filter((k) => !excluded.includes(k));

export type SystemRoleDefinition = {
  name: string;
  description: string;
  permissions: readonly PermissionKey[];
};

export const SYSTEM_ROLES = {
  owner: {
    name: "Owner",
    description: "Full organization control",
    permissions: PERMISSION_KEYS,
  },
  administrator: {
    name: "Administrator",
    description: "Organization operations and configuration",
    permissions: allExcept("organization.delete", "organization.ownership"),
  },
  community_manager: {
    name: "Community Manager",
    description: "Community and member management",
    permissions: [
      "members.read",
      "members.invite",
      "communities.read",
      "communities.manage",
      "chapters.manage",
      "contacts.read",
      "contacts.manage",
      "events.read",
      "registrations.read",
      "programs.read",
      "analytics.read",
      "reports.read",
    ],
  },
  event_manager: {
    name: "Event Manager",
    description: "Events, registrations and check-ins",
    permissions: [
      "members.read",
      "communities.read",
      "contacts.read",
      "events.read",
      "events.manage",
      "registrations.read",
      "registrations.manage",
      "checkins.manage",
      "analytics.read",
      "reports.read",
    ],
  },
  chapter_lead: {
    name: "Chapter Lead",
    description: "Assigned chapter operations",
    permissions: [
      "members.read",
      "communities.read",
      "chapters.manage",
      "contacts.read",
      "events.read",
      "events.manage",
      "registrations.read",
      "registrations.manage",
      "checkins.manage",
      "programs.read",
    ],
  },
  program_manager: {
    name: "Program Manager",
    description: "Programs and cohorts",
    permissions: [
      "members.read",
      "communities.read",
      "contacts.read",
      "events.read",
      "programs.read",
      "programs.manage",
      "analytics.read",
      "reports.read",
    ],
  },
  partnerships_manager: {
    name: "Partnerships Manager",
    description: "Partners and sponsorships",
    permissions: [
      "members.read",
      "communities.read",
      "events.read",
      "programs.read",
      "partnerships.read",
      "partnerships.manage",
      "sponsorships.financials.read",
      "reports.read",
      "reports.generate",
    ],
  },
  analyst: {
    name: "Analyst",
    description: "Read-only analytics and reports",
    permissions: [
      "members.read",
      "communities.read",
      "contacts.read",
      "events.read",
      "registrations.read",
      "programs.read",
      "partnerships.read",
      "analytics.read",
      "reports.read",
      "reports.generate",
    ],
  },
  member: {
    name: "Member",
    description: "Own profile, registrations and permitted public features",
    permissions: ["communities.read", "events.read", "programs.read"],
  },
} as const satisfies Record<string, SystemRoleDefinition>;

export type SystemRoleKey = keyof typeof SYSTEM_ROLES;
