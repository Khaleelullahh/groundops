export const ORGANIZATION_TYPES = [
  "developer_community",
  "university_community",
  "nonprofit",
  "company_community",
  "startup_ecosystem",
  "other",
] as const;
export type OrganizationType = (typeof ORGANIZATION_TYPES)[number];

export const ORGANIZATION_TYPE_LABELS: Record<OrganizationType, string> = {
  developer_community: "Developer community",
  university_community: "University community",
  nonprofit: "Nonprofit",
  company_community: "Company community",
  startup_ecosystem: "Startup ecosystem",
  other: "Other",
};

/** 3–48 chars, lowercase letters, digits and inner hyphens. */
export const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{1,46}[a-z0-9]$/;

export const INVITATION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
