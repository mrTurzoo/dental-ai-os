import "server-only";

import { z } from "zod";

const patientSexValues = ["FEMALE", "MALE", "OTHER", "UNKNOWN"] as const;

const patientIdSchema = z.string().trim().min(1).max(64);

const optionalText = (maxLength: number) =>
  z.preprocess((value) => {
    if (typeof value !== "string") {
      return value;
    }

    const trimmedValue = value.trim();
    return trimmedValue.length === 0 ? undefined : trimmedValue;
  }, z.string().trim().max(maxLength).optional());

const optionalEmail = z.preprocess((value) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length === 0 ? undefined : trimmedValue;
}, z.email().max(254).optional());

const optionalExternalReference = z.preprocess((value) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length === 0 ? undefined : trimmedValue;
}, z.string().trim().max(64).transform((value) => value.toUpperCase()).optional());

const editablePatientInputSchema = z.strictObject({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  dateOfBirth: z.iso.date(),
  sex: z.enum(patientSexValues),
  phone: optionalText(40),
  email: optionalEmail,
  addressLine1: z.string().trim().min(1).max(160),
  addressLine2: optionalText(160),
  city: z.string().trim().min(1).max(80),
  stateOrRegion: z.string().trim().min(1).max(80),
  postalCode: z.string().trim().min(1).max(24),
  externalReference: optionalExternalReference,
  notes: optionalText(500),
});

const contactMethodRefinement = {
  path: ["phone"],
  message: "Provide at least one demo contact method.",
};

export const patientSearchInputSchema = z.strictObject({
  query: optionalText(120),
  includeArchived: z.boolean().default(false),
});

export const createPatientInputSchema = editablePatientInputSchema.refine(
  (value) => value.phone || value.email,
  contactMethodRefinement,
);

export const updatePatientInputSchema = editablePatientInputSchema
  .extend({
    patientId: patientIdSchema,
  })
  .refine((value) => value.phone || value.email, contactMethodRefinement);

export const archivePatientInputSchema = z.strictObject({
  patientId: patientIdSchema,
});

export type PatientSearchInput = z.infer<typeof patientSearchInputSchema>;
export type CreatePatientInput = z.infer<typeof createPatientInputSchema>;
export type UpdatePatientInput = z.infer<typeof updatePatientInputSchema>;
export type ArchivePatientInput = z.infer<typeof archivePatientInputSchema>;
