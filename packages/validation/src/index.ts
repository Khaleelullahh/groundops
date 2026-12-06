import { ORGANIZATION_TYPES, SLUG_PATTERN } from "@groundops/shared";
import { z } from "zod";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null)
    .nullable()
    .optional();

const timezones = new Set(Intl.supportedValuesOf("timeZone").concat("UTC"));

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(SLUG_PATTERN, "Use 3–48 lowercase letters, numbers or hyphens");

export const organizationProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  type: z.enum(ORGANIZATION_TYPES),
  description: optionalText(500),
  website: z
    .string()
    .trim()
    .transform((v) => v || null)
    .pipe(z.url({ protocol: /^https?$/ }).nullable())
    .optional(),
  country: optionalText(100),
  timezone: z.string().refine((tz) => timezones.has(tz), "Unknown timezone"),
});

export const createOrganizationSchema = organizationProfileSchema.extend({ slug: slugSchema });

export const updateOrganizationSchema = organizationProfileSchema;

export const inviteMemberSchema = z.object({
  email: z.email().trim().toLowerCase(),
  roleId: z.uuid(),
});

export const changeMemberRoleSchema = z.object({
  memberId: z.uuid(),
  roleId: z.uuid(),
});

export const passwordSchema = z.string().min(8, "Use at least 8 characters").max(128);

export const signUpSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.email().trim().toLowerCase(),
  password: passwordSchema,
});

export const signInSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;

export { slugify } from "./slugify";
