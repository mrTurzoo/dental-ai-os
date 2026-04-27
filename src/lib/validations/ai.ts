import "server-only";

import { z } from "zod";

export const aiArtifactTypeValues = [
  "INTERNAL_HANDOFF",
  "FOLLOW_UP_DRAFT",
  "VISIT_SUMMARY",
  "NOTE_CLEANUP",
  "NEXT_STEP_CHECKLIST",
] as const;

export const aiArtifactStatusValues = [
  "GENERATED",
  "APPROVED",
  "REJECTED",
  "DISCARDED",
] as const;

export const aiContextTypeValues = [
  "NONE",
  "PATIENT",
  "APPOINTMENT",
  "TREATMENT",
] as const;

export const aiReviewDecisionValues = [
  "APPROVE",
  "REJECT",
  "DISCARD",
] as const;

const idSchema = z.string().trim().min(1).max(64);
const aiArtifactTypeSchema = z.enum(aiArtifactTypeValues);
const aiArtifactStatusSchema = z.enum(aiArtifactStatusValues);
const aiContextTypeSchema = z.enum(aiContextTypeValues);
const aiReviewDecisionSchema = z.enum(aiReviewDecisionValues);

const emptyStringToUndefined = (value: unknown) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length === 0 ? undefined : trimmedValue;
};

const optionalIdSchema = z.preprocess(emptyStringToUndefined, idSchema.optional());
const optionalPurposeSchema = z.preprocess(
  emptyStringToUndefined,
  z.string().trim().max(500).optional(),
);
const optionalReviewedOutputTextSchema = z.preprocess(
  emptyStringToUndefined,
  z.string().trim().max(6000).optional(),
);
const optionalReviewReasonSchema = z.preprocess(
  emptyStringToUndefined,
  z.string().trim().max(500).optional(),
);
const optionalAiArtifactTypeSchema = z.preprocess(
  emptyStringToUndefined,
  aiArtifactTypeSchema.optional(),
);
const optionalAiArtifactStatusSchema = z.preprocess(
  emptyStringToUndefined,
  aiArtifactStatusSchema.optional(),
);
const optionalAiContextTypeSchema = z.preprocess(
  emptyStringToUndefined,
  aiContextTypeSchema.optional(),
);

export const aiArtifactListQueryInputSchema = z.strictObject({
  status: optionalAiArtifactStatusSchema,
  artifactType: optionalAiArtifactTypeSchema,
  contextType: optionalAiContextTypeSchema,
  requesterMembershipId: optionalIdSchema,
});

export const requestAiDraftInputSchema = z.strictObject({
  artifactType: aiArtifactTypeSchema,
  patientId: optionalIdSchema,
  appointmentId: optionalIdSchema,
  treatmentId: optionalIdSchema,
  purpose: optionalPurposeSchema,
});

export const reviewAiArtifactInputSchema = z.strictObject({
  artifactId: idSchema,
  decision: aiReviewDecisionSchema,
  reviewedOutputText: optionalReviewedOutputTextSchema,
  reviewReason: optionalReviewReasonSchema,
});

export type AiArtifactListQueryInput = z.infer<
  typeof aiArtifactListQueryInputSchema
>;
export type RequestAiDraftInput = z.infer<typeof requestAiDraftInputSchema>;
export type ReviewAiArtifactInput = z.infer<
  typeof reviewAiArtifactInputSchema
>;
