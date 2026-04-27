export type BillingFormField =
  | "patientId"
  | "sourceType"
  | "treatmentId"
  | "appointmentId"
  | "lineItems"
  | "discountAmount"
  | "taxAmount"
  | "amountPaid"
  | "paidAt"
  | "note";

export type BillingFormActionState =
  | { ok: true; message?: string }
  | {
      ok: false;
      message: string;
      fieldErrors: Partial<Record<BillingFormField, string>>;
    };

export const initialBillingFormState: BillingFormActionState = {
  ok: true,
};
