import { AppointmentStatus, TreatmentStatus } from "@prisma/client";
import Link from "next/link";

import {
  cancelAppointmentAction,
  updateAppointmentStatusAction,
} from "../actions";
import {
  getAppointmentDetail,
  type AppointmentDetail,
} from "@/lib/appointments/appointments";
import {
  getAppointmentLinkedTreatments,
  type TreatmentListItem,
} from "@/lib/treatments/treatments";

type AppointmentDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const successNotices = {
  created: "Appointment created.",
  updated: "Appointment updated.",
  rescheduled: "Appointment rescheduled.",
  cancelled: "Appointment cancelled.",
  "status-updated": "Appointment status updated.",
} as const;

const statusLabels = {
  SCHEDULED: "Scheduled",
  CONFIRMED: "Confirmed",
  CHECKED_IN: "Checked in",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No-show",
} as const satisfies Record<AppointmentStatus, string>;

function readSingleParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function readSuccessNotice(value: string | string[] | undefined): string | null {
  const status = readSingleParam(value);

  if (status in successNotices) {
    return successNotices[status as keyof typeof successNotices];
  }

  return null;
}

function formatPatientName(appointment: AppointmentDetail) {
  return `${appointment.patient.firstName} ${appointment.patient.lastName}`;
}

function formatClinicDate(value: string, timezone: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: timezone,
  }).format(new Date(value));
}

function formatClinicTime(value: string, timezone: string) {
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: timezone,
  }).format(new Date(value));
}

function formatClinicDateTime(value: string, timezone: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: timezone,
  }).format(new Date(value));
}

function getStatusClassName(status: AppointmentStatus) {
  switch (status) {
    case AppointmentStatus.CONFIRMED:
    case AppointmentStatus.COMPLETED:
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case AppointmentStatus.CHECKED_IN:
      return "border-sky-200 bg-sky-50 text-sky-800";
    case AppointmentStatus.CANCELLED:
      return "border-amber-200 bg-amber-50 text-amber-800";
    case AppointmentStatus.NO_SHOW:
      return "border-rose-200 bg-rose-50 text-rose-800";
    case AppointmentStatus.SCHEDULED:
    default:
      return "border-slate-200 bg-slate-50 text-slate-700";
  }
}

function getTreatmentStatusClassName(status: TreatmentStatus) {
  switch (status) {
    case TreatmentStatus.IN_PROGRESS:
      return "border-sky-200 bg-sky-50 text-sky-800";
    case TreatmentStatus.COMPLETED:
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case TreatmentStatus.CANCELLED:
      return "border-amber-200 bg-amber-50 text-amber-800";
    case TreatmentStatus.PLANNED:
    default:
      return "border-slate-200 bg-slate-50 text-slate-700";
  }
}

function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-md border px-2 py-1 text-xs font-semibold ${getStatusClassName(
        status,
      )}`}
    >
      {statusLabels[status]}
    </span>
  );
}

function TreatmentStatusBadge({ status }: { status: TreatmentStatus }) {
  const label = status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

  return (
    <span
      className={`inline-flex w-fit items-center rounded-md border px-2 py-1 text-xs font-semibold ${getTreatmentStatusClassName(
        status,
      )}`}
    >
      {label}
    </span>
  );
}

function formatTreatmentLabel(treatment: TreatmentListItem): string {
  return treatment.title || treatment.code;
}

function formatAssignedTreatmentStaff(treatment: TreatmentListItem): string {
  const names = [
    treatment.assignedDentist?.fullName,
    treatment.assignedAssistant?.fullName,
  ].filter(Boolean);

  return names.length > 0 ? names.join(", ") : "Unassigned";
}

function LinkedTreatmentsPanel({
  treatments,
  timezone,
  createHref,
}: {
  treatments: TreatmentListItem[];
  timezone: string;
  createHref: string | null;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold text-slate-950">Linked treatments</h2>
        {createHref ? (
          <Link
            className="inline-flex h-11 items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
            href={createHref}
          >
            Create treatment
          </Link>
        ) : null}
      </div>
      {treatments.length === 0 ? (
        <p className="p-5 text-sm leading-6 text-slate-600">
          No linked treatments for this appointment.
        </p>
      ) : (
        <div className="divide-y divide-slate-200 px-5">
          {treatments.map((treatment) => (
            <div className="py-4" key={treatment.treatmentId}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-950">
                    {formatTreatmentLabel(treatment)}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {formatAssignedTreatmentStaff(treatment)}
                  </p>
                  <p className="mt-1 text-xs font-semibold uppercase text-slate-500">
                    {treatment.completedAt ? "Completed" : "Updated"}:{" "}
                    {formatClinicDateTime(
                      treatment.completedAt ?? treatment.updatedAt,
                      timezone,
                    )}
                  </p>
                </div>
                <TreatmentStatusBadge status={treatment.status} />
              </div>
              <Link
                className="mt-3 inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href={`/treatments/${treatment.treatmentId}`}
              >
                View treatment
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function DetailField({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase text-slate-500">
        {label}
      </dt>
      <dd className="mt-1 whitespace-pre-line break-words text-sm font-medium text-slate-900">
        {value}
      </dd>
    </div>
  );
}

function StatusAction({
  appointmentId,
  status,
  label,
}: {
  appointmentId: string;
  status: AppointmentStatus;
  label: string;
}) {
  return (
    <form action={updateAppointmentStatusAction}>
      <input name="appointmentId" type="hidden" value={appointmentId} />
      <input name="status" type="hidden" value={status} />
      <button
        className="inline-flex h-11 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
        type="submit"
      >
        {label}
      </button>
    </form>
  );
}

function DestructiveActions({ appointmentId }: { appointmentId: string }) {
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <form
        action={cancelAppointmentAction}
        className="rounded-xl border border-amber-200 bg-amber-50 p-3"
      >
        <input name="appointmentId" type="hidden" value={appointmentId} />
        <p className="text-sm font-medium leading-6 text-amber-900">
          Cancel appointment: Cancel this appointment? The appointment will remain in history and cannot be edited in Phase 5.
        </p>
        <button
          className="mt-3 inline-flex h-11 cursor-pointer items-center justify-center rounded-lg bg-amber-700 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
          type="submit"
        >
          Cancel appointment
        </button>
      </form>

      <form
        action={updateAppointmentStatusAction}
        className="rounded-xl border border-rose-200 bg-rose-50 p-3"
      >
        <input name="appointmentId" type="hidden" value={appointmentId} />
        <input name="status" type="hidden" value={AppointmentStatus.NO_SHOW} />
        <p className="text-sm font-medium leading-6 text-rose-900">
          Mark no-show: Mark this appointment as no-show? This closes the appointment in Phase 5.
        </p>
        <button
          className="mt-3 inline-flex h-11 cursor-pointer items-center justify-center rounded-lg bg-rose-700 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200"
          type="submit"
        >
          Mark no-show
        </button>
      </form>
    </div>
  );
}

function AppointmentActions({ appointment }: { appointment: AppointmentDetail }) {
  if (!appointment.canWrite) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
        You can view appointments. Schedule changes require appointment write access.
      </section>
    );
  }

  if (
    appointment.status === AppointmentStatus.COMPLETED ||
    appointment.status === AppointmentStatus.CANCELLED ||
    appointment.status === AppointmentStatus.NO_SHOW
  ) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
        This appointment is closed. Phase 5 does not allow edits to completed, cancelled, or no-show appointments.
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-lg font-semibold text-slate-950">
          Appointment actions
        </h2>
      </div>
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap gap-3">
          <Link
            className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
            href={`/appointments/${appointment.appointmentId}/edit`}
          >
            Edit appointment
          </Link>
          {appointment.status === AppointmentStatus.SCHEDULED ? (
            <StatusAction
              appointmentId={appointment.appointmentId}
              label="Confirm"
              status={AppointmentStatus.CONFIRMED}
            />
          ) : null}
          {appointment.status === AppointmentStatus.SCHEDULED ||
          appointment.status === AppointmentStatus.CONFIRMED ? (
            <>
              <StatusAction
                appointmentId={appointment.appointmentId}
                label="Check in"
                status={AppointmentStatus.CHECKED_IN}
              />
              <Link
                className="inline-flex h-11 items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href={`/appointments/${appointment.appointmentId}/reschedule`}
              >
                Reschedule
              </Link>
            </>
          ) : null}
          {appointment.status === AppointmentStatus.CHECKED_IN ? (
            <StatusAction
              appointmentId={appointment.appointmentId}
              label="Complete appointment"
              status={AppointmentStatus.COMPLETED}
            />
          ) : null}
        </div>

        {appointment.status === AppointmentStatus.SCHEDULED ||
        appointment.status === AppointmentStatus.CONFIRMED ? (
          <DestructiveActions appointmentId={appointment.appointmentId} />
        ) : null}
      </div>
    </section>
  );
}

export default async function AppointmentDetailPage({
  params,
  searchParams,
}: AppointmentDetailPageProps) {
  const { id } = await params;
  const queryParams = searchParams ? await searchParams : {};
  const notice = readSuccessNotice(queryParams.status);
  const appointment = await getAppointmentDetail(id);
  const linkedTreatments = await getAppointmentLinkedTreatments(id).catch(
    () => null,
  );
  const patientLabel = formatPatientName(appointment);
  const dateLabel = formatClinicDate(
    appointment.scheduledStartAt,
    appointment.timezone,
  );
  const timeRange = `${formatClinicTime(
    appointment.scheduledStartAt,
    appointment.timezone,
  )} - ${formatClinicTime(appointment.scheduledEndAt, appointment.timezone)}`;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3">
              <Link
                className="inline-flex w-fit text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href="/appointments"
              >
                Back to appointments
              </Link>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
                    Appointment details
                  </h1>
                  <StatusBadge status={appointment.status} />
                </div>
                <p className="text-sm leading-6 text-slate-600">
                  {dateLabel}, {timeRange} for{" "}
                  <Link
                    className="font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                    href={`/patients/${appointment.patient.patientId}`}
                  >
                    {patientLabel}
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </header>

        {notice ? (
          <section
            aria-live="polite"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
            role="status"
          >
            {notice}
          </section>
        ) : null}

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-semibold text-slate-950">
              Appointment summary
            </h2>
          </div>
          <dl className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailField label="Status" value={statusLabels[appointment.status]} />
            <DetailField label="Date" value={dateLabel} />
            <DetailField label="Clinic time" value={timeRange} />
            <DetailField
              label="Patient"
              value={
                <Link
                  className="text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                  href={`/patients/${appointment.patient.patientId}`}
                >
                  {patientLabel}
                </Link>
              }
            />
            <DetailField label="Short reason" value={appointment.reason} />
            <DetailField
              label="Assigned staff"
              value={appointment.assignedStaff?.fullName ?? "Unassigned"}
            />
            <DetailField
              label="Chair/room"
              value={appointment.chairOrRoom || "Unassigned"}
            />
            <DetailField
              label="Operational note"
              value={appointment.notes || "No operational note on file"}
            />
            <DetailField
              label="Last updated"
              value={formatClinicDateTime(
                appointment.updatedAt,
                appointment.timezone,
              )}
            />
          </dl>
        </section>

        <AppointmentActions appointment={appointment} />

        {linkedTreatments ? (
          <LinkedTreatmentsPanel
            createHref={
              linkedTreatments.canWrite
                ? `/treatments/new?appointmentId=${appointment.appointmentId}&patientId=${appointment.patient.patientId}`
                : null
            }
            timezone={appointment.timezone}
            treatments={linkedTreatments.treatments}
          />
        ) : null}
      </div>
    </main>
  );
}
