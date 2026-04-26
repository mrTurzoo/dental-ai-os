"use client";

import { useActionState, useMemo, useState } from "react";

import type {
  TreatmentFormData,
  TreatmentFormOptions,
} from "@/lib/treatments/treatments";
import {
  initialTreatmentFormState,
  type TreatmentFormActionState,
  type TreatmentFormField,
} from "./treatment-form-state";

type TreatmentFormProps = {
  mode: "create" | "edit";
  action: (
    previousState: TreatmentFormActionState,
    payload: FormData,
  ) => Promise<TreatmentFormActionState | void>;
  options: TreatmentFormOptions;
  treatment?: TreatmentFormData;
  treatmentId?: string;
  submitLabel: "Create treatment" | "Save treatment";
  defaults?: {
    patientId?: string;
    appointmentId?: string;
  };
};

type FormControlProps = {
  field: TreatmentFormField;
  label: string;
  children: (props: {
    id: string;
    errorId: string | undefined;
    hasError: boolean;
  }) => React.ReactNode;
  fieldErrors: Partial<Record<TreatmentFormField, string>>;
};

const inputClassName =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 aria-[invalid=true]:border-rose-300 aria-[invalid=true]:focus:border-rose-500 aria-[invalid=true]:focus:ring-rose-100";

const textAreaClassName =
  "min-h-28 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 aria-[invalid=true]:border-rose-300 aria-[invalid=true]:focus:border-rose-500 aria-[invalid=true]:focus:ring-rose-100";

function readTreatmentValue(
  treatment: TreatmentFormData | undefined,
  field: TreatmentFormField,
) {
  return treatment?.[field] ?? "";
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function Field({
  field,
  label,
  children,
  fieldErrors,
}: FormControlProps) {
  const error = fieldErrors[field];
  const id = `treatment-${field}`;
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

export function TreatmentForm({
  mode,
  action,
  options,
  treatment,
  treatmentId,
  submitLabel,
  defaults,
}: TreatmentFormProps) {
  async function validatedAction(
    previousState: TreatmentFormActionState,
    payload: FormData,
  ): Promise<TreatmentFormActionState> {
    const result = await action(previousState, payload);
    return result ?? initialTreatmentFormState;
  }

  const [state, formAction, pending] = useActionState(
    validatedAction,
    initialTreatmentFormState,
  );
  const fieldErrors = state.ok ? {} : state.fieldErrors;
  const defaultPatientId =
    treatment?.patientId ?? defaults?.patientId ?? "";
  const defaultAppointmentId =
    treatment?.appointmentId ?? defaults?.appointmentId ?? "";
  const [selectedPatientId, setSelectedPatientId] = useState(defaultPatientId);
  const currentTreatmentId = treatmentId ?? treatment?.treatmentId ?? "";
  const appointmentOptions = useMemo(() => {
    if (!selectedPatientId) {
      return options.appointments;
    }

    return options.appointments.filter(
      (appointment) => appointment.patientId === selectedPatientId,
    );
  }, [options.appointments, selectedPatientId]);

  return (
    <form
      action={formAction}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {mode === "edit" ? (
        <input name="treatmentId" type="hidden" value={currentTreatmentId} />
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
              disabled={mode === "edit"}
              id={id}
              name={mode === "create" ? "patientId" : undefined}
              onChange={(event) => {
                setSelectedPatientId(event.currentTarget.value);
              }}
              required={mode === "create"}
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

        <Field
          field="appointmentId"
          fieldErrors={fieldErrors}
          label="Linked appointment"
        >
          {({ id, errorId, hasError }) => (
            <select
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={defaultAppointmentId}
              id={id}
              name="appointmentId"
            >
              <option value="">No linked appointment</option>
              {appointmentOptions.map((appointment) => (
                <option
                  key={appointment.appointmentId}
                  value={appointment.appointmentId}
                >
                  {formatDateTime(appointment.scheduledStartAt)}
                </option>
              ))}
            </select>
          )}
        </Field>

        <Field field="title" fieldErrors={fieldErrors} label="Title">
          {({ id, errorId, hasError }) => (
            <input
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={readTreatmentValue(treatment, "title")}
              id={id}
              maxLength={120}
              name="title"
              required
            />
          )}
        </Field>

        <Field field="code" fieldErrors={fieldErrors} label="Code">
          {({ id, errorId, hasError }) => (
            <input
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={readTreatmentValue(treatment, "code")}
              id={id}
              maxLength={64}
              name="code"
            />
          )}
        </Field>

        <Field
          field="assignedDentistMembershipId"
          fieldErrors={fieldErrors}
          label="Assigned dentist"
        >
          {({ id, errorId, hasError }) => (
            <select
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={readTreatmentValue(
                treatment,
                "assignedDentistMembershipId",
              )}
              id={id}
              name="assignedDentistMembershipId"
            >
              <option value="">Unassigned</option>
              {options.dentists.map((dentist) => (
                <option
                  key={dentist.staffMembershipId}
                  value={dentist.staffMembershipId}
                >
                  {dentist.fullName}
                </option>
              ))}
            </select>
          )}
        </Field>

        <Field
          field="assignedAssistantMembershipId"
          fieldErrors={fieldErrors}
          label="Assigned assistant"
        >
          {({ id, errorId, hasError }) => (
            <select
              aria-describedby={errorId}
              aria-invalid={hasError}
              className={inputClassName}
              defaultValue={readTreatmentValue(
                treatment,
                "assignedAssistantMembershipId",
              )}
              id={id}
              name="assignedAssistantMembershipId"
            >
              <option value="">Unassigned</option>
              {options.assistants.map((assistant) => (
                <option
                  key={assistant.staffMembershipId}
                  value={assistant.staffMembershipId}
                >
                  {assistant.fullName}
                </option>
              ))}
            </select>
          )}
        </Field>

        <div className="md:col-span-2">
          <Field field="summary" fieldErrors={fieldErrors} label="Summary">
            {({ id, errorId, hasError }) => (
              <textarea
                aria-describedby={errorId}
                aria-invalid={hasError}
                className={textAreaClassName}
                defaultValue={readTreatmentValue(treatment, "summary")}
                id={id}
                maxLength={300}
                name="summary"
              />
            )}
          </Field>
        </div>

        <div className="md:col-span-2">
          <Field
            field="draftNotes"
            fieldErrors={fieldErrors}
            label="Draft operational note"
          >
            {({ id, errorId, hasError }) => (
              <>
                <textarea
                  aria-describedby={errorId}
                  aria-invalid={hasError}
                  className={textAreaClassName}
                  defaultValue={readTreatmentValue(treatment, "draftNotes")}
                  id={id}
                  maxLength={1000}
                  name="draftNotes"
                />
                <span className="text-sm leading-6 text-slate-600">
                  Human-authored staff note for operational context only.
                </span>
              </>
            )}
          </Field>
        </div>
      </section>

      <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:justify-end">
        <button
          aria-busy={pending}
          className={`inline-flex h-11 min-w-40 items-center justify-center rounded-lg px-4 text-sm font-semibold text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200 ${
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
