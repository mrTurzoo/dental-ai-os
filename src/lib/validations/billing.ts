import "server-only";

import { z } from "zod";

export const billingStatusValues = [
  "DRAFT",
  "ISSUED",
  "PARTIALLY_PAID",
  "PAID",
  "VOID",
] as const;

const sourceTypeValues = ["TREATMENT", "APPOINTMENT"] as const;
const balanceFilterValues = ["OPEN", "PAID", "VOID"] as const;

const idSchema = z.string().trim().min(1).max(64);
const billingStatusSchema = z.enum(billingStatusValues);
const sourceTypeSchema = z.enum(sourceTypeValues);
const balanceFilterSchema = z.enum(balanceFilterValues);
const decimalStringSchema = z
  .string()
  .trim()
  .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid amount.");

const emptyStringToUndefined = (value: unknown) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length === 0 ? undefined : trimmedValue;
};

const optionalIdSchema = z.preprocess(emptyStringToUndefined, idSchema.optional());
const optionalNoteSchema = z.preprocess(
  emptyStringToUndefined,
  z.string().trim().max(1000).optional(),
);
const optionalQuerySchema = z.preprocess(
  emptyStringToUndefined,
  z.string().trim().max(120).optional(),
);
const optionalBillingStatusSchema = z.preprocess(
  emptyStringToUndefined,
  billingStatusSchema.optional(),
);
const optionalSourceTypeSchema = z.preprocess(
  emptyStringToUndefined,
  sourceTypeSchema.optional(),
);
const optionalBalanceFilterSchema = z.preprocess(
  emptyStringToUndefined,
  balanceFilterSchema.optional(),
);
const optionalPaidAtSchema = z.preprocess(
  emptyStringToUndefined,
  z.coerce.date().optional(),
);

const billingLineItemInputSchema = z.strictObject({
  description: z.string().trim().min(1).max(160),
  quantity: decimalStringSchema,
  unitPrice: decimalStringSchema,
  sortOrder: z.number().int().min(0).optional(),
});

export const billingListQueryInputSchema = z.strictObject({
  query: optionalQuerySchema,
  status: optionalBillingStatusSchema,
  sourceType: optionalSourceTypeSchema,
  balance: optionalBalanceFilterSchema,
});

export const createBillingRecordInputSchema = z.strictObject({
  patientId: idSchema,
  treatmentId: optionalIdSchema,
  appointmentId: optionalIdSchema,
  sourceType: sourceTypeSchema,
  lineItems: z.array(billingLineItemInputSchema).min(1),
  discountAmount: decimalStringSchema,
  taxAmount: decimalStringSchema,
  amountPaid: decimalStringSchema.optional(),
  note: optionalNoteSchema,
});

export const updateBillingRecordInputSchema = z.strictObject({
  billingRecordId: idSchema,
  patientId: idSchema,
  treatmentId: optionalIdSchema,
  appointmentId: optionalIdSchema,
  sourceType: sourceTypeSchema,
  lineItems: z.array(billingLineItemInputSchema).min(1),
  discountAmount: decimalStringSchema,
  taxAmount: decimalStringSchema,
  amountPaid: decimalStringSchema.optional(),
  note: optionalNoteSchema,
});

export const issueBillingRecordInputSchema = z.strictObject({
  billingRecordId: idSchema,
});

export const updateBillingPaymentInputSchema = z.strictObject({
  billingRecordId: idSchema,
  amountPaid: decimalStringSchema,
  paidAt: optionalPaidAtSchema,
});

export const voidBillingRecordInputSchema = z.strictObject({
  billingRecordId: idSchema,
  note: optionalNoteSchema,
});

export type BillingListQueryInput = z.infer<
  typeof billingListQueryInputSchema
>;
export type CreateBillingRecordInput = z.infer<
  typeof createBillingRecordInputSchema
>;
export type UpdateBillingRecordInput = z.infer<
  typeof updateBillingRecordInputSchema
>;
export type IssueBillingRecordInput = z.infer<
  typeof issueBillingRecordInputSchema
>;
export type UpdateBillingPaymentInput = z.infer<
  typeof updateBillingPaymentInputSchema
>;
export type VoidBillingRecordInput = z.infer<
  typeof voidBillingRecordInputSchema
>;
