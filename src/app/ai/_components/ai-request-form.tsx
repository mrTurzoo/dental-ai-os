"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";

import { requestAiDraftAction, type AiDraftActionState } from "@/app/ai/actions";
import type { AiDraftRequestOptions } from "@/lib/ai/ai-artifacts";

type AiRequestFormProps = {
  options: AiDraftRequestOptions;
  defaults?: {
    patientId?: string;
    appointmentId?: string;
    treatmentId?: string;
  };
};

const artifactTypeOptions = [
  ["INTERNAL_HANDOFF", "Internal handoff summary"],
  ["FOLLOW_UP_DRAFT", "Follow-up draft"],
  ["VISIT_SUMMARY", "Visit/workflow summary"],
  ["NOTE_CLEANUP", "Note cleanup draft"],
  ["NEXT_STEP_CHECKLIST", "Next-step checklist"],
] as const;

const initialState: AiDraftActionState = {
  ok: true,
  message: "",
};

const inputClassName =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

const textAreaClassName =
  "min-h-28 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

function hasOption<T extends Record<string, string | null>>(
  options: T[],
  key: keyof T,
  value: string | undefined,
) {
  return value ? options.some((option) => option[key] === value) : false;
}

export function AiRequestForm({ options, defaults }: AiRequestFormProps) {
  const defaultPatientId = hasOption(
    options.patients,
    "patientId",
    defaults?.patientId,
  )
    ? defaults?.patientId ?? ""
    : "";
  const defaultAppointmentId = hasOption(
    options.appointments,
    "appointmentId",
    defaults?.appointmentId,
  )
    ? defaults?.appointmentId ?? ""
    : "";
  const defaultTreatmentId = hasOption(
    options.treatments,
    "treatmentId",
    defaults?.treatmentId,
  )
    ? defaults?.treatmentId ?? ""
    : "";
  const [selectedPatientId, setSelectedPatientId] = useState(defaultPatientId);
  const [selectedAppointmentId, setSelectedAppointmentId] =
    useState(defaultAppointmentId);
  const [selectedTreatmentId, setSelectedTreatmentId] =
    useState(defaultTreatmentId);
  const [state, formAction, pending] = useActionState(
    requestAiDraftAction,
    initialState,
  );
  const filteredAppointments = useMemo(() => {
    if (!selectedPatientId) return options.appointments;
    return options.appointments.filter(
      (appointment) => appointment.patientId === selectedPatientId,
    );
  }, [options.appointments, selectedPatientId]);
  const filteredTreatments = useMemo(() => {
    return options.treatments.filter((treatment) => {
      if (selectedAppointmentId) {
        return treatment.appointmentId === selectedAppointmentId;
      }
      if (selectedPatientId) {
        return treatment.patientId === selectedPatientId;
      }
      return true;
    });
  }, [options.treatments, selectedAppointmentId, selectedPatientId]);
  const previewItems = [
    selectedPatientId
      ? options.patients.find((patient) => patient.patientId === selectedPatientId)
      : null,
    selectedAppointmentId
      ? options.appointments.find(
          (appointment) => appointment.appointmentId === selectedAppointmentId,
        )
      : null,
    selectedTreatmentId
      ? options.treatments.find(
          (treatment) => treatment.treatmentId === selectedTreatmentId,
        )
      : null,
  ].filter(Boolean);

  return (
    <form
      action={formAction}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {!state.ok ? (
        <div
          className="border-b border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700"
          role="alert"
        >
          <p>{state.message}</p>
          <p className="mt-2">
            AI draft could not be generated. No unsafe prompt or provider
            payload was stored. Try again with bounded clinic context.
          </p>
        </div>
      ) : null}

      <section className="grid gap-4 px-5 py-5 md:grid-cols-2">
        <label className="flex flex-col gap-1.5 md:col-span-2">
          <span className="text-xs font-semibold uppercase text-slate-500">
            Draft type
          </span>
          <select className={inputClassName} name="artifactType" required>
            {artifactTypeOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase text-slate-500">
            Optional patient
          </span>
          <select
            className={inputClassName}
            defaultValue={defaultPatientId}
            name="patientId"
            onChange={(event) => {
              setSelectedPatientId(event.currentTarget.value);
              setSelectedAppointmentId("");
              setSelectedTreatmentId("");
            }}
          >
            <option value="">No patient context</option>
            {options.patients.map((patient) => (
              <option key={patient.patientId} value={patient.patientId}>
                {patient.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase text-slate-500">
            Optional appointment
          </span>
          <select
            className={inputClassName}
            name="appointmentId"
            onChange={(event) => {
              setSelectedAppointmentId(event.currentTarget.value);
              setSelectedTreatmentId("");
            }}
            value={selectedAppointmentId}
          >
            <option value="">No appointment context</option>
            {filteredAppointments.map((appointment) => (
              <option
                key={appointment.appointmentId}
                value={appointment.appointmentId}
              >
                {appointment.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 md:col-span-2">
          <span className="text-xs font-semibold uppercase text-slate-500">
            Optional treatment
          </span>
          <select
            className={inputClassName}
            name="treatmentId"
            onChange={(event) => {
              setSelectedTreatmentId(event.currentTarget.value);
            }}
            value={selectedTreatmentId}
          >
            <option value="">No treatment context</option>
            {filteredTreatments.map((treatment) => (
              <option key={treatment.treatmentId} value={treatment.treatmentId}>
                {treatment.label}
              </option>
            ))}
          </select>
        </label>

        <div className="rounded-xl border border-cyan-200 bg-cyan-50 p-4 md:col-span-2">
          <h2 className="text-lg font-semibold text-slate-950">
            Safe context preview
          </h2>
          {previewItems.length > 0 ? (
            <dl className="mt-3 grid gap-3 text-sm text-slate-700 sm:grid-cols-3">
              {selectedPatientId ? (
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-500">
                    Patient category
                  </dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {options.patients.find(
                      (patient) => patient.patientId === selectedPatientId,
                    )?.previewLabel ?? "patient context"}{" "}
                    ({selectedPatientId})
                  </dd>
                </div>
              ) : null}
              {selectedAppointmentId ? (
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-500">
                    Appointment category
                  </dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {options.appointments.find(
                      (appointment) =>
                        appointment.appointmentId === selectedAppointmentId,
                    )?.previewLabel ?? "appointment context"}{" "}
                    ({selectedAppointmentId})
                  </dd>
                </div>
              ) : null}
              {selectedTreatmentId ? (
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-500">
                    Treatment category
                  </dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {options.treatments.find(
                      (treatment) => treatment.treatmentId === selectedTreatmentId,
                    )?.previewLabel ?? "treatment context"}{" "}
                    ({selectedTreatmentId})
                  </dd>
                </div>
              ) : null}
            </dl>
          ) : (
            <p className="mt-2 text-sm leading-6 text-slate-700">
              No linked context selected. The request will use the selected
              draft type and standard bounded staff purpose only.
            </p>
          )}
        </div>

        <label className="flex flex-col gap-1.5 md:col-span-2">
          <span className="text-xs font-semibold uppercase text-slate-500">
            Optional bounded purpose
          </span>
          <textarea
            className={textAreaClassName}
            maxLength={500}
            name="purpose"
            placeholder="Keep this brief and avoid sensitive free-text."
          />
        </label>
      </section>

      <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:justify-end">
        <Link
          className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
          href="/ai"
        >
          Back to AI drafts
        </Link>
        <button
          aria-busy={pending}
          className={`inline-flex h-11 min-w-40 items-center justify-center rounded-lg px-4 text-sm font-semibold text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200 ${
            pending
              ? "cursor-wait bg-slate-300"
              : "cursor-pointer bg-emerald-600 hover:bg-emerald-700"
          }`}
          type="submit"
        >
          {pending ? "Requesting..." : "Request AI draft"}
        </button>
      </div>
    </form>
  );
}
