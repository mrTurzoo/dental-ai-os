"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { writeAuditLog } from "@/lib/audit/audit-log";
import {
  createBillingRecord,
  issueBillingRecord,
  updateBillingPayment,
  updateBillingRecord,
  voidBillingRecord,
  type BillingMutationResult,
  type BillingPaymentMutationResult,
} from "@/lib/billing/billing";
import {
  createBillingRecordInputSchema,
  issueBillingRecordInputSchema,
  updateBillingPaymentInputSchema,
  updateBillingRecordInputSchema,
  voidBillingRecordInputSchema,
} from "@/lib/validations/billing";
import type {
  BillingFormActionState,
  BillingFormField,
} from "./_components/billing-form-state";

type Payload = {
  get(key: string): unknown;
  entries(): IterableIterator<[string, unknown]>;
};

type BillingActionResult = BillingMutationResult | BillingPaymentMutationResult;

const billingValidationMessage =
  "Billing record could not be saved. Review the highlighted fields and confirm the patient, source record, and billing values are eligible for this clinic.";

const billingFormFields = [
  "patientId",
  "sourceType",
  "treatmentId",
  "appointmentId",
  "lineItems",
  "discountAmount",
  "taxAmount",
  "amountPaid",
  "paidAt",
  "note",
] satisfies BillingFormField[];

const fieldErrorMessages = {
  "Select an active patient in this clinic. Archived patients cannot receive new billing records.":
    ["patientId"],
  "Select a completed, unbilled treatment for an active patient in this clinic.":
    ["treatmentId"],
  "Select a completed or past appointment for the same active patient in this clinic.":
    ["appointmentId"],
  "Select a completed treatment or eligible past appointment for this billing record.":
    ["treatmentId", "appointmentId"],
  "Amount paid cannot exceed total amount.": ["amountPaid"],
  "Billing records require at least one line item.": ["lineItems"],
  "Only draft billing records can be edited in Phase 7.": ["lineItems"],
  "Only issued or partially paid billing records can receive payment updates in Phase 7.":
    ["amountPaid"],
} as const satisfies Record<string, readonly BillingFormField[]>;

function getTextValue(payload: Payload, key: string) {
  const value = payload.get(key);
  return typeof value === "string" ? value : "";
}

function isBillingFormField(value: unknown): value is BillingFormField {
  return (
    typeof value === "string" &&
    billingFormFields.includes(value as BillingFormField)
  );
}

function getLineItems(payload: Payload) {
  const indexes = new Set<number>();

  for (const [key] of payload.entries()) {
    const match = /^lineItems\.(\d+)\./.exec(key);
    if (match) {
      indexes.add(Number(match[1]));
    }
  }

  return [...indexes]
    .sort((first, second) => first - second)
    .map((index) => ({
      ["description"]: getTextValue(payload, `lineItems.${index}.description`),
      quantity: getTextValue(payload, `lineItems.${index}.quantity`),
      unitPrice: getTextValue(payload, `lineItems.${index}.unitPrice`),
      sortOrder: index + 1,
    }));
}

function billingPayload(payload: Payload) {
  return {
    patientId: getTextValue(payload, "patientId"),
    sourceType: getTextValue(payload, "sourceType"),
    treatmentId: getTextValue(payload, "treatmentId"),
    appointmentId: getTextValue(payload, "appointmentId"),
    ["lineItems"]: getLineItems(payload),
    discountAmount: getTextValue(payload, "discountAmount"),
    taxAmount: getTextValue(payload, "taxAmount"),
    ["amountPaid"]: getTextValue(payload, "amountPaid"),
    ["note"]: getTextValue(payload, "note"),
  };
}

function toBillingFormErrorState(
  issues: { path: PropertyKey[]; message: string }[],
): BillingFormActionState {
  const fieldErrors: Partial<Record<BillingFormField, string>> = {};

  for (const issue of issues) {
    const field =
      issue.path[0] === "lineItems" ? "lineItems" : issue.path[0];

    if (isBillingFormField(field) && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }

  return {
    ok: false,
    message: billingValidationMessage,
    fieldErrors,
  };
}

function toBillingDomainErrorState(error: unknown): BillingFormActionState {
  const message =
    error instanceof Error ? error.message : "Billing record could not be saved.";
  const fields = fieldErrorMessages[message as keyof typeof fieldErrorMessages];
  const fieldErrors: Partial<Record<BillingFormField, string>> = {};

  for (const field of fields ?? []) {
    fieldErrors[field] = message;
  }

  return {
    ok: false,
    message: billingValidationMessage,
    fieldErrors,
  };
}

function revalidateBillingPaths(result: BillingActionResult) {
  revalidatePath("/billing");
  revalidatePath(`/billing/${result.billingRecordId}`);
  revalidatePath(`/patients/${result.patientId}`);
  if (result.treatmentId) {
    revalidatePath(`/treatments/${result.treatmentId}`);
  }
  if (result.appointmentId) {
    revalidatePath(`/appointments/${result.appointmentId}`);
  }
  revalidatePath("/");
}

async function auditBillingMutation(
  result: BillingActionResult,
  action: string,
  summary: string,
) {
  await writeAuditLog({
    clinicId: result.clinicId,
    actorMembershipId: result.actorMembershipId,
    entityType: "billingRecord",
    entityId: result.billingRecordId,
    action,
    summary,
    metadata: {
      changedFields: result.changedFields,
      previousStatus: result.previousStatus,
      newStatus: result.newStatus,
    },
  });
}

export async function createBillingRecordAction(
  _previousState: BillingFormActionState,
  payload: Payload,
) {
  const parsed = createBillingRecordInputSchema.safeParse(billingPayload(payload));

  if (!parsed.success) {
    return toBillingFormErrorState(parsed.error.issues);
  }

  let result: BillingMutationResult;

  try {
    result = await createBillingRecord(parsed.data);
  } catch (error) {
    return toBillingDomainErrorState(error);
  }

  await auditBillingMutation(result, "billing.created", "Created billing record.");
  revalidateBillingPaths(result);
  redirect(`/billing/${result.billingRecordId}?status=created`);
}

export async function updateBillingRecordAction(
  _previousState: BillingFormActionState,
  payload: Payload,
) {
  const parsed = updateBillingRecordInputSchema.safeParse({
    billingRecordId: getTextValue(payload, "billingRecordId"),
    ...billingPayload(payload),
  });

  if (!parsed.success) {
    return toBillingFormErrorState(parsed.error.issues);
  }

  let result: BillingMutationResult;

  try {
    result = await updateBillingRecord(parsed.data);
  } catch (error) {
    return toBillingDomainErrorState(error);
  }

  await auditBillingMutation(result, "billing.updated", "Updated billing record.");
  revalidateBillingPaths(result);
  redirect(`/billing/${result.billingRecordId}?status=updated`);
}

export async function issueBillingRecordAction(payload: Payload) {
  const parsed = issueBillingRecordInputSchema.parse({
    billingRecordId: getTextValue(payload, "billingRecordId"),
  });
  const result = await issueBillingRecord(parsed);

  await auditBillingMutation(result, "billing.issued", "Issued billing record.");
  revalidateBillingPaths(result);
  redirect(`/billing/${result.billingRecordId}?status=issued`);
}

export async function updateBillingPaymentAction(
  _previousStateOrPayload: BillingFormActionState | Payload,
  payload?: Payload,
) {
  const submittedPayload = payload ?? (_previousStateOrPayload as Payload);
  const parsed = updateBillingPaymentInputSchema.safeParse({
    billingRecordId: getTextValue(submittedPayload, "billingRecordId"),
    ["amountPaid"]: getTextValue(submittedPayload, "amountPaid"),
    paidAt: getTextValue(submittedPayload, "paidAt"),
  });

  if (!parsed.success) {
    return toBillingFormErrorState(parsed.error.issues);
  }

  let result: BillingPaymentMutationResult;

  try {
    result = await updateBillingPayment(parsed.data);
  } catch (error) {
    return toBillingDomainErrorState(error);
  }

  const isPaid = result.newStatus === "PAID";

  await auditBillingMutation(
    result,
    isPaid ? "billing.paid" : "billing.payment_updated",
    isPaid ? "Marked billing record paid." : "Updated billing payment state.",
  );
  revalidateBillingPaths(result);
  redirect(
    `/billing/${result.billingRecordId}?status=${
      isPaid ? "paid" : "payment-updated"
    }`,
  );
}

export async function voidBillingRecordAction(payload: Payload) {
  const parsed = voidBillingRecordInputSchema.parse({
    billingRecordId: getTextValue(payload, "billingRecordId"),
    ["note"]: getTextValue(payload, "note"),
  });
  const result = await voidBillingRecord(parsed);

  await auditBillingMutation(result, "billing.voided", "Voided billing record.");
  revalidateBillingPaths(result);
  redirect(`/billing/${result.billingRecordId}?status=voided`);
}
