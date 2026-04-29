import "server-only";

import { z } from "zod";

export const treatmentStatusValues = [
  "PLANNED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
] as const;

const idSchema = z.string().trim().min(1).max(64);
const treatmentStatusSchema = z.enum(treatmentStatusValues);
const titleSchema = z.string().trim().min(1).max(120);

const emptyStringToUndefined = (value: unknown) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length === 0 ? undefined : trimmedValue;
};

const optionalIdSchema = z.preprocess(emptyStringToUndefined, idSchema.optional());

const optionalCodeSchema = z.preprocess(
  emptyStringToUndefined,
  z.string().trim().max(64).optional(),
);
const optionalSummarySchema = z.preprocess(
  emptyStringToUndefined,
  z.string().trim().max(300).optional(),
);
const optionalDraftNotesSchema = z.preprocess(
  emptyStringToUndefined,
  z.string().trim().max(1000).optional(),
);
const optionalQuerySchema = z.preprocess(
  emptyStringToUndefined,
  z.string().trim().max(120).optional(),
);
const optionalTreatmentStatusSchema = z.preprocess(
  emptyStringToUndefined,
  treatmentStatusSchema.optional(),
);

export const treatmentListQueryInputSchema = z.strictObject({
  status: optionalTreatmentStatusSchema,
  assignedStaffMembershipId: optionalIdSchema,
  query: optionalQuerySchema,
});

export const createTreatmentInputSchema = z.strictObject({
  patientId: idSchema,
  appointmentId: optionalIdSchema,
  assignedDentistMembershipId: optionalIdSchema,
  assignedAssistantMembershipId: optionalIdSchema,
  code: optionalCodeSchema,
  title: titleSchema,
  summary: optionalSummarySchema,
  draftNotes: optionalDraftNotesSchema,
});

export const updateTreatmentInputSchema = z.strictObject({
  treatmentId: idSchema,
  appointmentId: optionalIdSchema,
  assignedDentistMembershipId: optionalIdSchema,
  assignedAssistantMembershipId: optionalIdSchema,
  code: optionalCodeSchema,
  title: titleSchema,
  summary: optionalSummarySchema,
  draftNotes: optionalDraftNotesSchema,
});

export const updateTreatmentStatusInputSchema = z.strictObject({
  treatmentId: idSchema,
  status: treatmentStatusSchema,
});

export type TreatmentListQueryInput = z.infer<
  typeof treatmentListQueryInputSchema
>;
export type CreateTreatmentInput = z.infer<typeof createTreatmentInputSchema>;
export type UpdateTreatmentInput = z.infer<typeof updateTreatmentInputSchema>;
export type UpdateTreatmentStatusInput = z.infer<
  typeof updateTreatmentStatusInputSchema
>;
