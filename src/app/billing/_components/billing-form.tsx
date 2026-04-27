"use client";

import { useActionState, useMemo, useState, type ReactNode } from "react";

import type {
  AppointmentBillingContext,
  BillingFormData,
  BillingFormOptions,
  TreatmentBillingContext,
} from "@/lib/billing/billing";
import {
  initialBillingFormState,
  type BillingFormActionState,
  type BillingFormField,
} from "./billing-form-state";

type BillingFormProps = {
  mode: "create" | "edit";
  action: (
    previousState: BillingFormActionState,
    payload: FormData,
  ) => Promise<BillingFormActionState | void>;
  options: BillingFormOptions;
  billingRecord?: BillingFormData;
  submitLabel: "Create billing record" | "Save billing record";
  defaults?: {
    patientId?: string;
    treatmentId?: string;
    appointmentId?: string;
  };
};

type FormControlProps = {
  field: BillingFormField;
  label: string;
  children: (props: {
    id: string;
    errorId: string | undefined;
    hasError: boolean;
  }) => ReactNode;
  fieldErrors: Partial<Record<BillingFormField, string>>;
};

type LineItemRow = {
  key: string;
  description: string;
  quantity: string;
  unitPrice: string;
};

const inputClassName =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 aria-[invalid=true]:border-rose-300 aria-[invalid=true]:focus:border-rose-500 aria-[invalid=true]:focus:ring-rose-100";

const textAreaClassName =
  "min-h-28 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 aria-[invalid=true]:border-rose-300 aria-[invalid=true]:focus:border-rose-500 aria-[invalid=true]:focus:ring-rose-100";

function Field({ field, label, children, fieldErrors }: FormControlProps) {
  const error = fieldErrors[field];
  const id = `billing-${field}`;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <label className="flex flex-col gap-1.5" htmlFor={id}>
      <span className="text-xs font-semibold uppercase text-slate-500">
        {label}
      </span>
      {children({ id, errorId, hasError: Boolean(error) })}
      {error ? (
        <span className="text-sm font-medium text-rose-700" id={errorId}>
          {error}
        </span>
      ) : null}
    </label>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function formatMoney(value: number) {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

function toNumber(value: string) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function sourceTreatmentLabel(treatment: TreatmentBillingContext) {
  const code = treatment.code ? `${treatment.code} - ` : "";
  const date = treatment.completedAt ? ` (${formatDate(treatment.completedAt)})` : "";
  return `${code}${treatment.title}${date}`;
}

function sourceAppointmentLabel(appointment: AppointmentBillingContext) {
  return `${formatDate(appointment.scheduledStartAt)} - ${appointment.reason}`;
}

function makeLineItemRows(billingRecord?: BillingFormData): LineItemRow[] {
  if (billingRecord?.lineItems.length) {
    return billingRecord.lineItems.map((lineItem, index) => ({
      key: `existing-${index}`,
      description: lineItem.description,
      quantity: lineItem.quantity,
      unitPrice: lineItem.unitPrice,
    }));
  }

  return [
    {
      key: "new-0",
      description: "",
      quantity: "1.00",
      unitPrice: "0.00",
    },
  ];
}

function existingTreatmentOption(
  billingRecord: BillingFormData | undefined,
  treatments: TreatmentBillingContext[],
) {
  if (
    billingRecord?.treatmentId &&
    !treatments.some(
      (treatment) => treatment.treatmentId === billingRecord.treatmentId,
    )
  ) {
    return (
      <option value={billingRecord.treatmentId}>
        Current source treatment
      </option>
    );
  }

  return null;
}

function existingAppointmentOption(
  billingRecord: BillingFormData | undefined,
  appointments: AppointmentBillingContext[],
) {
  if (
    billingRecord?.appointmentId &&
    !appointments.some(
      (appointment) => appointment.appointmentId === billingRecord.appointmentId,
    )
  ) {
    return (
      <option value={billingRecord.appointmentId}>
        Current source appointment
      </option>
    );
  }

  return null;
}

export function BillingForm({
  mode,
  action,
  options,
  billingRecord,
  submitLabel,
  defaults,
}: BillingFormProps) {
  async function validatedAction(
    previousState: BillingFormActionState,
    payload: FormData,
  ): Promise<BillingFormActionState> {
    const result = await action(previousState, payload);
    return result ?? initialBillingFormState;
  }

  const [state, formAction, pending] = useActionState(
    validatedAction,
    initialBillingFormState,
  );
  const fieldErrors = state.ok ? {} : state.fieldErrors;
  const defaultPatientId =
    billingRecord?.patientId ?? defaults?.patientId ?? options.defaults.patientId;
  const defaultSourceType =
    billingRecord?.sourceType ??
    (defaults?.appointmentId || options.defaults.appointmentId
      ? "APPOINTMENT"
      : "TREATMENT");
  const defaultTreatmentId =
    billingRecord?.treatmentId ?? defaults?.treatmentId ?? options.defaults.treatmentId;
  const defaultAppointmentId =
    billingRecord?.appointmentId ??
    defaults?.appointmentId ??
    options.defaults.appointmentId;
  const [selectedPatientId, setSelectedPatientId] = useState(defaultPatientId);
  const [sourceType, setSourceType] = useState<"TREATMENT" | "APPOINTMENT">(
    defaultSourceType,
  );
  const [lineItems, setLineItems] = useState(() =>
    makeLineItemRows(billingRecord),
  );
  const [discountAmount, setDiscountAmount] = useState(
    billingRecord?.discountAmount ?? "0.00",
  );
  const [taxAmount, setTaxAmount] = useState(billingRecord?.taxAmount ?? "0.00");
  const filteredTreatments = useMemo(() => {
    if (!selectedPatientId) return options.treatments;
    return options.treatments.filter(
      (treatment) => treatment.patientId === selectedPatientId,
    );
  }, [options.treatments, selectedPatientId]);
  const filteredAppointments = useMemo(() => {
    if (!selectedPatientId) return options.appointments;
    return options.appointments.filter(
      (appointment) => appointment.patientId === selectedPatientId,
    );
  }, [options.appointments, selectedPatientId]);
  const subtotal = lineItems.reduce(
    (total, lineItem) =>
      total + toNumber(lineItem.quantity) * toNumber(lineItem.unitPrice),
    0,
  );
  const total = Math.max(0, subtotal - toNumber(discountAmount) + toNumber(taxAmount));

  return (
    <form
      action={formAction}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {mode === "edit" && billingRecord ? (
        <input
          name="billingRecordId"
          type="hidden"
          value={billingRecord.billingRecordId}
        />
      ) : null}

      {!state.ok ? (
        <div
          className="border-b border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700"
          role="alert"
        >
          {state.message}
        </div>
      ) : null}

      <section className="grid gap-4 px-5 py-5 md:grid-cols-2">
        <Field field="patientId" fieldErrors={fieldErrors} label="Patient">
          {({ id, errorId, hasError }) => (
            <select
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={defaultPatientId}
              id={id}
              name="patientId"
              onChange={(event) => {
                setSelectedPatientId(event.currentTarget.value);
              }}
              required
            >
              <option value="">Select an active patient</option>
              {options.patients.map((patient) => (
                <option key={patient.patientId} value={patient.patientId}>
                  {patient.lastName}, {patient.firstName}
                </option>
              ))}
            </select>
          )}
        </Field>

        <Field field="sourceType" fieldErrors={fieldErrors} label="Source type">
          {({ id, errorId, hasError }) => (
            <select
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              id={id}
              name="sourceType"
              onChange={(event) => {
                setSourceType(event.currentTarget.value as "TREATMENT" | "APPOINTMENT");
              }}
              value={sourceType}
            >
              <option value="TREATMENT">Source treatment</option>
              <option value="APPOINTMENT">Source appointment</option>
            </select>
          )}
        </Field>

        <Field
          field="treatmentId"
          fieldErrors={fieldErrors}
          label="Source treatment"
        >
          {({ id, errorId, hasError }) => (
            <select
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={defaultTreatmentId}
              disabled={sourceType !== "TREATMENT"}
              id={id}
              name="treatmentId"
              required={sourceType === "TREATMENT"}
            >
              <option value="">Select a completed treatment</option>
              {existingTreatmentOption(billingRecord, filteredTreatments)}
              {filteredTreatments.map((treatment) => (
                <option key={treatment.treatmentId} value={treatment.treatmentId}>
                  {sourceTreatmentLabel(treatment)}
                </option>
              ))}
            </select>
          )}
        </Field>

        <Field
          field="appointmentId"
          fieldErrors={fieldErrors}
          label="Source appointment"
        >
          {({ id, errorId, hasError }) => (
            <select
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={defaultAppointmentId}
              disabled={sourceType !== "APPOINTMENT"}
              id={id}
              name="appointmentId"
              required={sourceType === "APPOINTMENT"}
            >
              <option value="">Select an eligible appointment</option>
              {existingAppointmentOption(billingRecord, filteredAppointments)}
              {filteredAppointments.map((appointment) => (
                <option
                  key={appointment.appointmentId}
                  value={appointment.appointmentId}
                >
                  {sourceAppointmentLabel(appointment)}
                </option>
              ))}
            </select>
          )}
        </Field>

        <div className="md:col-span-2">
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">
                  Line items
                </h2>
                {fieldErrors.lineItems ? (
                  <p className="text-sm font-medium text-rose-700">
                    {fieldErrors.lineItems}
                  </p>
                ) : null}
              </div>
              <button
                className="inline-flex h-9 w-fit items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700"
                onClick={() => {
                  setLineItems((current) => [
                    ...current,
                    {
                      key: `new-${Date.now()}`,
                      description: "",
                      quantity: "1.00",
                      unitPrice: "0.00",
                    },
                  ]);
                }}
                type="button"
              >
                Add line
              </button>
            </div>

            <div className="space-y-3">
              {lineItems.map((lineItem, index) => {
                const lineTotal =
                  toNumber(lineItem.quantity) * toNumber(lineItem.unitPrice);

                return (
                  <div
                    className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3 md:grid-cols-[minmax(0,1fr)_120px_140px_120px_auto]"
                    key={lineItem.key}
                  >
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold uppercase text-slate-500">
                        Description
                      </span>
                      <input
                        className={inputClassName}
                        maxLength={160}
                        name={`lineItems.${index}.description`}
                        onChange={(event) => {
                          const value = event.currentTarget.value;
                          setLineItems((current) =>
                            current.map((item) =>
                              item.key === lineItem.key
                                ? { ...item, description: value }
                                : item,
                            ),
                          );
                        }}
                        required
                        value={lineItem.description}
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold uppercase text-slate-500">
                        Quantity
                      </span>
                      <input
                        className={inputClassName}
                        min="0.01"
                        name={`lineItems.${index}.quantity`}
                        onChange={(event) => {
                          const value = event.currentTarget.value;
                          setLineItems((current) =>
                            current.map((item) =>
                              item.key === lineItem.key
                                ? { ...item, quantity: value }
                                : item,
                            ),
                          );
                        }}
                        required
                        step="0.01"
                        type="number"
                        value={lineItem.quantity}
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold uppercase text-slate-500">
                        Unit price
                      </span>
                      <input
                        className={inputClassName}
                        min="0"
                        name={`lineItems.${index}.unitPrice`}
                        onChange={(event) => {
                          const value = event.currentTarget.value;
                          setLineItems((current) =>
                            current.map((item) =>
                              item.key === lineItem.key
                                ? { ...item, unitPrice: value }
                                : item,
                            ),
                          );
                        }}
                        required
                        step="0.01"
                        type="number"
                        value={lineItem.unitPrice}
                      />
                    </label>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold uppercase text-slate-500">
                        Line total
                      </span>
                      <div className="flex h-11 items-center rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium tabular-nums text-slate-700">
                        {formatMoney(lineTotal)}
                      </div>
                    </div>
                    <button
                      className="h-11 self-end rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 transition-colors duration-200 hover:border-rose-300 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={lineItems.length === 1}
                      onClick={() => {
                        setLineItems((current) =>
                          current.filter((item) => item.key !== lineItem.key),
                        );
                      }}
                      type="button"
                    >
                      Remove line
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <Field
          field="discountAmount"
          fieldErrors={fieldErrors}
          label="Discount amount"
        >
          {({ id, errorId, hasError }) => (
            <input
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              id={id}
              min="0"
              name="discountAmount"
              onChange={(event) => {
                setDiscountAmount(event.currentTarget.value);
              }}
              required
              step="0.01"
              type="number"
              value={discountAmount}
            />
          )}
        </Field>

        <Field field="taxAmount" fieldErrors={fieldErrors} label="Tax amount">
          {({ id, errorId, hasError }) => (
            <input
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              id={id}
              min="0"
              name="taxAmount"
              onChange={(event) => {
                setTaxAmount(event.currentTarget.value);
              }}
              required
              step="0.01"
              type="number"
              value={taxAmount}
            />
          )}
        </Field>

        <div className="md:col-span-2">
          <Field field="note" fieldErrors={fieldErrors} label="Operational billing note">
            {({ id, errorId, hasError }) => (
              <textarea
                aria-describedby={errorId}
                aria-invalid={hasError}
                className={textAreaClassName}
                defaultValue={billingRecord?.note ?? ""}
                id={id}
                maxLength={1000}
                name="note"
              />
            )}
          </Field>
        </div>

        <aside className="rounded-xl border border-slate-200 bg-slate-50 p-4 md:col-span-2">
          <p className="text-sm font-medium text-slate-700">
            Final totals are calculated server-side.
          </p>
          <dl className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-3">
            <div className="flex items-center justify-between gap-3">
              <dt>Subtotal</dt>
              <dd className="font-medium tabular-nums">{formatMoney(subtotal)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt>Adjustments</dt>
              <dd className="font-medium tabular-nums">
                {formatMoney(toNumber(taxAmount) - toNumber(discountAmount))}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt>Total</dt>
              <dd className="font-semibold tabular-nums text-slate-950">
                {formatMoney(total)}
              </dd>
            </div>
          </dl>
        </aside>
      </section>

      <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:justify-end">
        <button
          aria-busy={pending}
          className={`inline-flex h-11 min-w-44 items-center justify-center rounded-lg px-4 text-sm font-semibold text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200 ${
            pending
              ? "cursor-wait bg-slate-300"
              : "cursor-pointer bg-emerald-600 hover:bg-emerald-700"
          }`}
          type="submit"
        >
          {pending ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
