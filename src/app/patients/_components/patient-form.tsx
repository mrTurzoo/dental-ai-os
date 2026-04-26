"use client";

import { useActionState } from "react";

import type { PatientFormData } from "@/lib/patients/patients";
import {
  initialPatientFormState,
  type PatientFormActionState,
  type PatientFormField,
} from "./patient-form-state";

type PatientFormProps = {
  mode: "create" | "edit";
  action: (
    previousState: PatientFormActionState,
    payload: FormData,
  ) => Promise<PatientFormActionState | void>;
  patient?: PatientFormData;
  patientId?: string;
  submitLabel?: "Create patient" | "Save changes";
};

type FormControlProps = {
  field: PatientFormField;
  label: string;
  children: (props: {
    id: string;
    errorId: string | undefined;
    hasError: boolean;
  }) => React.ReactNode;
  fieldErrors: Partial<Record<PatientFormField, string>>;
};

const inputClassName =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 aria-[invalid=true]:border-rose-300 aria-[invalid=true]:focus:border-rose-500 aria-[invalid=true]:focus:ring-rose-100";

const textAreaClassName =
  "min-h-28 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 aria-[invalid=true]:border-rose-300 aria-[invalid=true]:focus:border-rose-500 aria-[invalid=true]:focus:ring-rose-100";

function readPatientValue(
  patient: PatientFormData | undefined,
  field: PatientFormField,
) {
  return patient?.[field] ?? "";
}

function Field({
  field,
  label,
  children,
  fieldErrors,
}: FormControlProps) {
  const error = fieldErrors[field];
  const id = `patient-${field}`;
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

function FormSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-slate-200 px-5 py-5 first:border-t-0">
      <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">{children}</div>
    </section>
  );
}

export function PatientForm({
  mode,
  action,
  patient,
  patientId,
  submitLabel,
}: PatientFormProps) {
  async function validatedAction(
    previousState: PatientFormActionState,
    payload: FormData,
  ): Promise<PatientFormActionState> {
    const result = await action(previousState, payload);
    return result ?? initialPatientFormState;
  }

  const [state, formAction, pending] = useActionState(
    validatedAction,
    initialPatientFormState,
  );
  const fieldErrors = state.ok ? {} : state.fieldErrors;
  const resolvedSubmitLabel =
    submitLabel ?? (mode === "create" ? "Create patient" : "Save changes");

  return (
    <form
      action={formAction}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {mode === "edit" ? (
        <input name="patientId" type="hidden" value={patientId ?? ""} />
      ) : null}

      {!state.ok ? (
        <div
          className="border-b border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700"
          role="alert"
        >
          {state.message}
        </div>
      ) : null}

      <FormSection title="Identity">
        <Field field="firstName" fieldErrors={fieldErrors} label="First name">
          {({ id, errorId, hasError }) => (
            <input
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={readPatientValue(patient, "firstName")}
              id={id}
              name="firstName"
              required
            />
          )}
        </Field>
        <Field field="lastName" fieldErrors={fieldErrors} label="Last name">
          {({ id, errorId, hasError }) => (
            <input
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={readPatientValue(patient, "lastName")}
              id={id}
              name="lastName"
              required
            />
          )}
        </Field>
        <Field
          field="dateOfBirth"
          fieldErrors={fieldErrors}
          label="Date of birth"
        >
          {({ id, errorId, hasError }) => (
            <input
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={readPatientValue(patient, "dateOfBirth")}
              id={id}
              name="dateOfBirth"
              required
              type="date"
            />
          )}
        </Field>
        <Field field="sex" fieldErrors={fieldErrors} label="Sex">
          {({ id, errorId, hasError }) => (
            <select
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={patient?.sex ?? "UNKNOWN"}
              id={id}
              name="sex"
              required
            >
              <option value="FEMALE">FEMALE</option>
              <option value="MALE">MALE</option>
              <option value="OTHER">OTHER</option>
              <option value="UNKNOWN">UNKNOWN</option>
            </select>
          )}
        </Field>
      </FormSection>

      <FormSection title="Contact">
        <Field field="phone" fieldErrors={fieldErrors} label="Phone">
          {({ id, errorId, hasError }) => (
            <input
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={readPatientValue(patient, "phone")}
              id={id}
              name="phone"
              type="tel"
            />
          )}
        </Field>
        <Field field="email" fieldErrors={fieldErrors} label="Email">
          {({ id, errorId, hasError }) => (
            <input
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={readPatientValue(patient, "email")}
              id={id}
              name="email"
              type="email"
            />
          )}
        </Field>
      </FormSection>

      <FormSection title="Address">
        <Field
          field="addressLine1"
          fieldErrors={fieldErrors}
          label="Address line 1"
        >
          {({ id, errorId, hasError }) => (
            <input
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={readPatientValue(patient, "addressLine1")}
              id={id}
              name="addressLine1"
              required
            />
          )}
        </Field>
        <Field
          field="addressLine2"
          fieldErrors={fieldErrors}
          label="Address line 2"
        >
          {({ id, errorId, hasError }) => (
            <input
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={readPatientValue(patient, "addressLine2")}
              id={id}
              name="addressLine2"
            />
          )}
        </Field>
        <Field field="city" fieldErrors={fieldErrors} label="City">
          {({ id, errorId, hasError }) => (
            <input
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={readPatientValue(patient, "city")}
              id={id}
              name="city"
              required
            />
          )}
        </Field>
        <Field
          field="stateOrRegion"
          fieldErrors={fieldErrors}
          label="State or region"
        >
          {({ id, errorId, hasError }) => (
            <input
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={readPatientValue(patient, "stateOrRegion")}
              id={id}
              name="stateOrRegion"
              required
            />
          )}
        </Field>
        <Field
          field="postalCode"
          fieldErrors={fieldErrors}
          label="Postal code"
        >
          {({ id, errorId, hasError }) => (
            <input
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={readPatientValue(patient, "postalCode")}
              id={id}
              name="postalCode"
              required
            />
          )}
        </Field>
      </FormSection>

      <FormSection title="Operational fields">
        <Field
          field="externalReference"
          fieldErrors={fieldErrors}
          label="External reference"
        >
          {({ id, errorId, hasError }) => (
            <input
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={readPatientValue(patient, "externalReference")}
              id={id}
              name="externalReference"
            />
          )}
        </Field>
        <div className="md:col-span-2">
          <Field
            field="notes"
            fieldErrors={fieldErrors}
            label="Operational notes"
          >
            {({ id, errorId, hasError }) => (
              <textarea
                aria-describedby={errorId}
                aria-invalid={hasError}
                className={textAreaClassName}
                defaultValue={readPatientValue(patient, "notes")}
                id={id}
                maxLength={500}
                name="notes"
              />
            )}
          </Field>
        </div>
      </FormSection>

      <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:justify-end">
        <button
          aria-busy={pending}
          className={`inline-flex h-11 items-center justify-center rounded-lg px-4 text-sm font-semibold text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200 ${
            pending
              ? "cursor-wait bg-slate-300"
              : "cursor-pointer bg-emerald-600 hover:bg-emerald-700"
          }`}
          type="submit"
        >
          {resolvedSubmitLabel}
        </button>
      </div>
    </form>
  );
}
