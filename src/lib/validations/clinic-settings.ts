import "server-only";

import { z } from "zod";

const TIME_24_HOUR_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const PHONE_PATTERN = /^[0-9+()\-\s]{7,20}$/;
const INVOICE_PREFIX_PATTERN = /^[A-Za-z0-9-]{1,10}$/;

function emptyValueToUndefined(value: unknown) {
  if (value === null) {
    return undefined;
  }

  if (typeof value !== "string") {
    return value;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length === 0 ? undefined : trimmedValue;
}

const booleanLikeSchema = z.preprocess((value) => {
  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return value;
}, z.boolean());

const requiredText = (maxLength: number) =>
  z.string().trim().min(1).max(maxLength);

const optionalText = (maxLength: number) =>
  z.preprocess(emptyValueToUndefined, z.string().trim().max(maxLength).optional());

const optionalTimeSchema = z.preprocess(
  emptyValueToUndefined,
  z.string().regex(TIME_24_HOUR_PATTERN).optional(),
);

const businessDaySchema = z
  .strictObject({
    isOpen: booleanLikeSchema,
    openTime: optionalTimeSchema,
    closeTime: optionalTimeSchema,
  })
  .superRefine((value, ctx) => {
    if (!value.isOpen) {
      return;
    }

    if (!value.openTime || !value.closeTime) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Open days require both openTime and closeTime.",
        path: ["openTime"],
      });
      return;
    }

    if (value.openTime >= value.closeTime) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "closeTime must be later than openTime.",
        path: ["closeTime"],
      });
    }
  });

export const businessHoursSchema = z.strictObject({
  monday: businessDaySchema,
  tuesday: businessDaySchema,
  wednesday: businessDaySchema,
  thursday: businessDaySchema,
  friday: businessDaySchema,
  saturday: businessDaySchema,
  sunday: businessDaySchema,
});

export const appointmentSlotDefaultsSchema = z.strictObject({
  durationMinutes: z.coerce.number().int().min(5).max(180),
  bufferBeforeMinutes: z.coerce.number().int().min(0).max(60),
  bufferAfterMinutes: z.coerce.number().int().min(0).max(60),
});

export const billingPreferencesSchema = z.strictObject({
  invoicePrefix: z
    .string()
    .trim()
    .min(1)
    .max(10)
    .regex(INVOICE_PREFIX_PATTERN)
    .transform((value) => value.toUpperCase()),
  paymentTermDays: z.coerce.number().int().min(0).max(90),
  notesTemplate: optionalText(500),
});

export const clinicSettingsInputSchema = z.strictObject({
  name: requiredText(120),
  displayName: requiredText(120),
  timezone: requiredText(100),
  contactEmail: z.email().max(254),
  contactPhone: z.string().trim().regex(PHONE_PATTERN),
  addressLine1: requiredText(120),
  addressLine2: optionalText(120),
  city: requiredText(80),
  stateOrRegion: requiredText(80),
  postalCode: requiredText(20),
  country: requiredText(80),
  businessHours: businessHoursSchema,
  appointmentSlotDefaults: appointmentSlotDefaultsSchema,
  billingPreferences: billingPreferencesSchema,
});

export type BusinessHoursInput = z.infer<typeof businessHoursSchema>;
export type AppointmentSlotDefaultsInput = z.infer<
  typeof appointmentSlotDefaultsSchema
>;
export type BillingPreferencesInput = z.infer<typeof billingPreferencesSchema>;
export type ClinicSettingsInput = z.infer<typeof clinicSettingsInputSchema>;
