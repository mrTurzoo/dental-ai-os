"use client";

import { useActionState, useState } from "react";

import type {
  AppointmentFormData,
  AppointmentFormOptions,
} from "@/lib/appointments/appointments";
import {
  initialAppointmentFormState,
  type AppointmentFormActionState,
  type AppointmentFormField,
} from "./appointment-form-state";

type AppointmentFormMode = "create" | "edit" | "reschedule";

type AppointmentFormProps = {
  mode: AppointmentFormMode;
  action: (
    previousState: AppointmentFormActionState,
    payload: FormData,
  ) => Promise<AppointmentFormActionState | void>;
  options: AppointmentFormOptions;
  appointment?: AppointmentFormData;
  appointmentId?: string;
  submitLabel: "Create appointment" | "Save appointment" | "Reschedule appointment";
  defaultDurationMinutes: number;
  defaults?: {
    patientId?: string;
  };
};

type FormControlProps = {
  field: AppointmentFormField;
  label: string;
  children: (props: {
    id: string;
    errorId: string | undefined;
    hasError: boolean;
  }) => React.ReactNode;
  fieldErrors: Partial<Record<AppointmentFormField, string>>;
};

const inputClassName =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 aria-[invalid=true]:border-rose-300 aria-[invalid=true]:focus:border-rose-500 aria-[invalid=true]:focus:ring-rose-100";

const textAreaClassName =
  "min-h-28 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 aria-[invalid=true]:border-rose-300 aria-[invalid=true]:focus:border-rose-500 aria-[invalid=true]:focus:ring-rose-100";

function addMinutes(time: string, minutesToAdd: number) {
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  const totalMinutes = hour * 60 + minute + minutesToAdd;
  const normalizedMinutes = Math.max(0, Math.min(totalMinutes, 23 * 60 + 59));
  const nextHour = Math.floor(normalizedMinutes / 60);
  const nextMinute = normalizedMinutes % 60;

  return `${nextHour.toString().padStart(2, "0")}:${nextMinute
    .toString()
    .padStart(2, "0")}`;
}

function readAppointmentValue(
  appointment: AppointmentFormData | undefined,
  field: AppointmentFormField,
) {
  return appointment?.[field] ?? "";
}

function Field({
  field,
  label,
  children,
  fieldErrors,
}: FormControlProps) {
  const error = fieldErrors[field];
  const id = `appointment-${field}`;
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

function ReadOnlyContext({
  appointment,
  mode,
}: {
  appointment?: AppointmentFormData;
  mode: AppointmentFormMode;
}) {
  if (!appointment || mode === "create") {
    return null;
  }

  return (
    <section className="border-t border-slate-200 px-5 py-5 first:border-t-0">
      <h2 className="text-lg font-semibold text-slate-950">
        Appointment context
      </h2>
      <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="text-xs font-semibold uppercase text-slate-500">
            Current date
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            {appointment.scheduleDate}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-slate-500">
            Current time
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            {appointment.startTime} - {appointment.endTime}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-slate-500">
            Status
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            {appointment.status}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-slate-500">
            Reason
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            {appointment.reason}
          </dd>
        </div>
      </dl>
    </section>
  );
}

export function AppointmentForm({
  mode,
  action,
  options,
  appointment,
  appointmentId,
  submitLabel,
  defaultDurationMinutes,
  defaults,
}: AppointmentFormProps) {
  async function validatedAction(
    previousState: AppointmentFormActionState,
    payload: FormData,
  ): Promise<AppointmentFormActionState> {
    const result = await action(previousState, payload);
    return result ?? initialAppointmentFormState;
  }

  const [state, formAction, pending] = useActionState(
    validatedAction,
    initialAppointmentFormState,
  );
  const fieldErrors = state.ok ? {} : state.fieldErrors;
  const [startTime, setStartTime] = useState(appointment?.startTime ?? "");
  const [endTime, setEndTime] = useState(appointment?.endTime ?? "");
  const showScheduleFields = mode === "create" || mode === "reschedule";
  const showDetailFields = mode === "create" || mode === "edit";
  const showPatientField = mode === "create" || mode === "edit";
  const currentAppointmentId = appointmentId ?? appointment?.appointmentId ?? "";
  const defaultPatientId =
    appointment?.patientId ??
    (defaults?.patientId &&
    options.patients.some((patient) => patient.patientId === defaults.patientId)
      ? defaults.patientId
      : "");

  return (
    <form
      action={formAction}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {mode !== "create" ? (
        <input name="appointmentId" type="hidden" value={currentAppointmentId} />
      ) : null}

      {!state.ok ? (
        <div
          className="border-b border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700"
          role="alert"
        >
          Appointment was not saved. Review the highlighted fields and try again.
        </div>
      ) : null}

      <ReadOnlyContext appointment={appointment} mode={mode} />

      {showScheduleFields ? (
        <FormSection title={mode === "create" ? "Schedule" : "New schedule"}>
          <Field
            field="scheduleDate"
            fieldErrors={fieldErrors}
            label="Schedule date"
          >
            {({ id, errorId, hasError }) => (
              <input
                aria-describedby={errorId}
                aria-invalid={hasError}
                className={inputClassName}
                defaultValue={readAppointmentValue(appointment, "scheduleDate")}
                id={id}
                name="scheduleDate"
                required
                type="date"
              />
            )}
          </Field>
          <Field field="startTime" fieldErrors={fieldErrors} label="Start time">
            {({ id, errorId, hasError }) => (
              <input
                aria-describedby={errorId}
                aria-invalid={hasError}
                className={inputClassName}
                id={id}
                name="startTime"
                onChange={(event) => {
                  const nextStartTime = event.currentTarget.value;
                  setStartTime(nextStartTime);
                  if (!appointment?.endTime && !endTime && nextStartTime) {
                    setEndTime(
                      addMinutes(nextStartTime, defaultDurationMinutes),
                    );
                  }
                }}
                required
                type="time"
                value={startTime}
              />
            )}
          </Field>
          <Field field="endTime" fieldErrors={fieldErrors} label="End time">
            {({ id, errorId, hasError }) => (
              <input
                aria-describedby={errorId}
                aria-invalid={hasError}
                className={inputClassName}
                id={id}
                name="endTime"
                onChange={(event) => setEndTime(event.currentTarget.value)}
                required
                type="time"
                value={endTime}
              />
            )}
          </Field>
          <p className="self-end text-sm leading-6 text-slate-600">
            Times use the clinic timezone.
          </p>
        </FormSection>
      ) : null}

      {showDetailFields ? (
        <FormSection title="Appointment details">
          {showPatientField ? (
            <Field field="patientId" fieldErrors={fieldErrors} label="Patient">
              {({ id, errorId, hasError }) => (
                <select
                aria-describedby={errorId}
                aria-invalid={hasError}
                className={inputClassName}
                defaultValue={defaultPatientId}
                id={id}
                name="patientId"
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
          ) : null}

          <Field
            field="assignedStaffMembershipId"
            fieldErrors={fieldErrors}
            label="Assigned staff"
          >
            {({ id, errorId, hasError }) => (
              <select
                aria-describedby={errorId}
                aria-invalid={hasError}
                className={inputClassName}
                defaultValue={readAppointmentValue(
                  appointment,
                  "assignedStaffMembershipId",
                )}
                id={id}
                name="assignedStaffMembershipId"
              >
                <option value="">Unassigned</option>
                {options.staff.map((staff) => (
                  <option
                    key={staff.staffMembershipId}
                    value={staff.staffMembershipId}
                  >
                    {staff.fullName}
                  </option>
                ))}
              </select>
            )}
          </Field>

          <Field field="chairOrRoom" fieldErrors={fieldErrors} label="Chair/room">
            {({ id, errorId, hasError }) => (
              <input
                aria-describedby={errorId}
                aria-invalid={hasError}
                className={inputClassName}
                defaultValue={readAppointmentValue(appointment, "chairOrRoom")}
                id={id}
                name="chairOrRoom"
              />
            )}
          </Field>

          <Field field="reason" fieldErrors={fieldErrors} label="Reason">
            {({ id, errorId, hasError }) => (
              <input
                aria-describedby={errorId}
                aria-invalid={hasError}
                className={inputClassName}
                defaultValue={readAppointmentValue(appointment, "reason")}
                id={id}
                maxLength={120}
                name="reason"
                required
              />
            )}
          </Field>

          <div className="md:col-span-2">
            <Field
              field="notes"
              fieldErrors={fieldErrors}
              label="Operational note"
            >
              {({ id, errorId, hasError }) => (
                <textarea
                  aria-describedby={errorId}
                  aria-invalid={hasError}
                  className={textAreaClassName}
                  defaultValue={readAppointmentValue(appointment, "notes")}
                  id={id}
                  maxLength={500}
                  name="notes"
                />
              )}
            </Field>
          </div>
        </FormSection>
      ) : null}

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
