import "server-only";

import { z } from "zod";

const roleValues = [
  "CLINIC_OWNER",
  "DENTIST",
  "RECEPTIONIST",
  "DENTAL_ASSISTANT",
  "BILLING_ADMIN",
] as const;

const lifecycleTargetValues = ["ACTIVE", "INACTIVE"] as const;

const membershipIdSchema = z.string().trim().min(1).max(128);

const optionalText = (maxLength: number) =>
  z.preprocess((value) => {
    if (typeof value !== "string") {
      return value;
    }

    const trimmedValue = value.trim();
    return trimmedValue.length === 0 ? undefined : trimmedValue;
  }, z.string().trim().max(maxLength).optional());

export const createStaffMembershipInputSchema = z.strictObject({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(254).transform((value) => value.toLowerCase()),
  role: z.enum(roleValues),
  jobTitle: optionalText(120),
});

export const updateStaffMembershipRoleInputSchema = z.strictObject({
  membershipId: membershipIdSchema,
  role: z.enum(roleValues),
});

export const updateStaffMembershipStatusInputSchema = z.strictObject({
  membershipId: membershipIdSchema,
  status: z.enum(lifecycleTargetValues),
});

export type CreateStaffMembershipInput = z.infer<
  typeof createStaffMembershipInputSchema
>;
export type UpdateStaffMembershipRoleInput = z.infer<
  typeof updateStaffMembershipRoleInputSchema
>;
export type UpdateStaffMembershipStatusInput = z.infer<
  typeof updateStaffMembershipStatusInputSchema
>;
