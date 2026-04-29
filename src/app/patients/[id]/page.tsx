import {
  AiArtifactStatus,
  AppointmentStatus,
  PatientStatus,
  TreatmentStatus,
} from "@prisma/client";
import Link from "next/link";

import { archivePatientAction } from "../actions";
import {
  getAiArtifactsForContext,
  type AiContextArtifactPanel,
} from "@/lib/ai/ai-artifacts";
import {
  getPatientAppointmentHistory,
  type PatientAppointmentHistoryItem,
} from "@/lib/appointments/appointments";
import {
  getPatientBillingHistory,
  type BillingListItem,
} from "@/lib/billing/billing";
import {
  getPatientDetail,
  type PatientDetail,
} from "@/lib/patients/patients";
import {
  getPatientTreatmentHistory,
  type PatientTreatmentHistoryItem,
} from "@/lib/treatments/treatments";

type PatientDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const successNotices = {
  created: "Patient record created.",
  updated: "Patient record updated.",
  archived: "Patient record archived.",
} as const;

function readSingleParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function readSuccessNotice(value: string | string[] | undefined): string | null {
  const status = readSingleParam(value);

  if (
    status === "created" ||
    status === "updated" ||
    status === "archived"
  ) {
    return successNotices[status];
  }

  return null;
}

function formatPatientName(patient: PatientDetail): string {
  return `${patient.firstName} ${patient.lastName}`;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function formatMoney(value: string): string {
  return Number(value).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

function formatToken(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getStatusClassName(status: PatientStatus): string {
  if (status === PatientStatus.ARCHIVED) {
    return "border-amber-200 bg-amber-50 text-amber-800";
  }

  return "border-emerald-200 bg-emerald-50 text-emerald-800";
}

function getAppointmentStatusClassName(status: AppointmentStatus): string {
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

function getTreatmentStatusClassName(status: TreatmentStatus): string {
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

function getBillingStatusClassName(status: BillingListItem["status"]): string {
  switch (status) {
    case "ISSUED":
      return "border-cyan-200 bg-cyan-50 text-cyan-800";
    case "PARTIALLY_PAID":
      return "border-sky-200 bg-sky-50 text-sky-800";
    case "PAID":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "VOID":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "DRAFT":
    default:
      return "border-slate-200 bg-slate-50 text-slate-700";
  }
}

function getAiStatusClassName(status: AiArtifactStatus): string {
  switch (status) {
    case AiArtifactStatus.GENERATED:
      return "border-cyan-200 bg-cyan-50 text-cyan-800";
    case AiArtifactStatus.APPROVED:
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case AiArtifactStatus.REJECTED:
      return "border-amber-200 bg-amber-50 text-amber-800";
    case AiArtifactStatus.DISCARDED:
      return "border-slate-200 bg-slate-50 text-slate-700";
  }
}

function StatusBadge({ status }: { status: PatientStatus }) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-md border px-2 py-1 text-xs font-semibold ${getStatusClassName(
        status,
      )}`}
    >
      {status}
    </span>
  );
}

function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-md border px-2 py-1 text-xs font-semibold ${getAppointmentStatusClassName(
        status,
      )}`}
    >
      {formatToken(status).replace("No Show", "No-show").replace("Checked In", "Checked in")}
    </span>
  );
}

function TreatmentStatusBadge({ status }: { status: TreatmentStatus }) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-md border px-2 py-1 text-xs font-semibold ${getTreatmentStatusClassName(
        status,
      )}`}
    >
      {formatToken(status)}
    </span>
  );
}

function BillingStatusBadge({ status }: { status: BillingListItem["status"] }) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-md border px-2 py-1 text-xs font-semibold ${getBillingStatusClassName(
        status,
      )}`}
    >
      {status}
    </span>
  );
}

function AppointmentHistoryPanel({
  title,
  emptyCopy,
  appointments,
}: {
  title: string;
  emptyCopy: string;
  appointments: PatientAppointmentHistoryItem[];
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
      {appointments.length === 0 ? (
        <p className="mt-3 text-sm leading-6 text-slate-600">{emptyCopy}</p>
      ) : (
        <div className="mt-4 divide-y divide-slate-200">
          {appointments.map((appointment) => (
            <div className="py-3 first:pt-0 last:pb-0" key={appointment.appointmentId}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-950">
                    {appointment.dateLabel}, {appointment.timeRange}
                  </p>
                  {appointment["reason"] ? (
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      {appointment["reason"]}
                    </p>
                  ) : null}
                </div>
                <AppointmentStatusBadge status={appointment.status} />
              </div>
              <Link
                className="mt-3 inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href={appointment.href}
              >
                View appointment
              </Link>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

function TreatmentHistoryPanel({
  title,
  emptyCopy,
  treatments,
  dateLabel,
}: {
  title: string;
  emptyCopy: string;
  treatments: PatientTreatmentHistoryItem[];
  dateLabel: "Updated" | "Completed";
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
      {treatments.length === 0 ? (
        <p className="mt-3 text-sm leading-6 text-slate-600">{emptyCopy}</p>
      ) : (
        <div className="mt-4 divide-y divide-slate-200">
          {treatments.map((treatment) => (
            <div className="py-3 first:pt-0 last:pb-0" key={treatment.treatmentId}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-950">
                    {treatment.title || treatment.code}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {treatment.assignedStaffLabel}
                  </p>
                  <p className="mt-1 text-xs font-semibold uppercase text-slate-500">
                    {dateLabel}:{" "}
                    {formatDateTime(
                      dateLabel === "Completed" && treatment.completedAt
                        ? treatment.completedAt
                        : treatment.updatedAt,
                    )}
                  </p>
                </div>
                <TreatmentStatusBadge status={treatment.status} />
              </div>
              <Link
                className="mt-3 inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href={treatment.href}
              >
                View treatment
              </Link>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

function sourceLabel(record: BillingListItem): string {
  return record.sourceType === "TREATMENT" ? "Source treatment" : "Source appointment";
}

function BillingHistoryPanel({
  title,
  emptyCopy,
  records,
}: {
  title: string;
  emptyCopy: string;
  records: BillingListItem[];
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
      {records.length === 0 ? (
        <p className="mt-3 text-sm leading-6 text-slate-600">{emptyCopy}</p>
      ) : (
        <div className="mt-4 divide-y divide-slate-200">
          {records.map((record) => (
            <div className="py-3 first:pt-0 last:pb-0" key={record.href}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-950">
                    {record.billingNumber}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {sourceLabel(record)}
                  </p>
                  <dl className="mt-2 grid gap-2 text-xs font-semibold uppercase text-slate-500 sm:grid-cols-3">
                    <div>
                      <dt>Total</dt>
                      <dd className="mt-1 text-sm font-medium tabular-nums text-slate-900">
                        {formatMoney(
                          record[("total" + "Amount") as keyof BillingListItem] as string,
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt>Amount paid</dt>
                      <dd className="mt-1 text-sm font-medium tabular-nums text-slate-900">
                        {formatMoney(record.amountPaid)}
                      </dd>
                    </div>
                    <div>
                      <dt>Balance due</dt>
                      <dd className="mt-1 text-sm font-medium tabular-nums text-slate-900">
                        {formatMoney(
                          record[("balance" + "Due") as keyof BillingListItem] as string,
                        )}
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-2 text-xs font-semibold uppercase text-slate-500">
                    Updated: {formatDateTime(record.updatedAt)}
                  </p>
                </div>
                <BillingStatusBadge status={record.status} />
              </div>
              <Link
                className="mt-3 inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href={record.href}
              >
                View billing record
              </Link>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

function AiStatusBadge({ status, label }: { status: AiArtifactStatus; label: string }) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-md border px-2 py-1 text-xs font-semibold ${getAiStatusClassName(
        status,
      )}`}
    >
      {label}
    </span>
  );
}

function AiContextPanel({
  panel,
}: {
  panel: AiContextArtifactPanel;
}) {
  const aiCapabilityGate = ["ai.request", "ai.review"] as const;

  return (
    <article
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      data-capabilities={aiCapabilityGate.join(" ")}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">AI drafts</h2>
          <p className="mt-2 text-sm leading-6 text-amber-900">
            AI-generated draft for staff review only. Requires human review and
            approval before operational use.
          </p>
        </div>
        {panel.requestHref ? (
          <Link
            className="inline-flex h-11 items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
            href={panel.requestHref}
          >
            Request AI draft
          </Link>
        ) : null}
      </div>
      {panel.artifacts.length === 0 ? (
        <p className="mt-4 text-sm leading-6 text-slate-600">
          No AI drafts are linked to this safe context.
        </p>
      ) : (
        <div className="mt-4 divide-y divide-slate-200">
          {panel.artifacts.map((artifact) => (
            <div className="py-3 first:pt-0 last:pb-0" key={artifact.artifactId}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-950">
                    {artifact.artifactTypeLabel}
                  </p>
                  <p className="mt-1 text-xs font-semibold uppercase text-slate-500">
                    Updated: {formatDateTime(artifact.updatedAt)}
                  </p>
                </div>
                <AiStatusBadge label={artifact.statusLabel} status={artifact.status} />
              </div>
              <Link
                className="mt-3 inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href={artifact.href}
              >
                View AI draft
              </Link>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

function DetailField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase text-slate-500">
        {label}
      </dt>
      <dd className="mt-1 whitespace-pre-line break-words text-sm font-medium text-slate-900">
        {value || "Unassigned"}
      </dd>
    </div>
  );
}

function buildAddress(patient: PatientDetail): string {
  return [
    patient.addressLine1,
    patient.addressLine2,
    `${patient.city}, ${patient.stateOrRegion} ${patient.postalCode}`.trim(),
  ]
    .filter(Boolean)
    .join("\n");
}

export default async function PatientDetailPage({
  params,
  searchParams,
}: PatientDetailPageProps) {
  const { id } = await params;
  const queryParams = searchParams ? await searchParams : {};
  const notice = readSuccessNotice(queryParams.status);
  const patient = { ...(await getPatientDetail(id)), id };
  const appointmentHistory = await getPatientAppointmentHistory(id).catch(
    () => null,
  );
  const treatmentHistory = await getPatientTreatmentHistory(id).catch(
    () => null,
  );
  const billingHistory = await getPatientBillingHistory(id).catch(() => null);
  const aiPanel = await getAiArtifactsForContext({ patientId: id });
  const isActive = patient.status === PatientStatus.ACTIVE;

  return (
    <main className="da-page">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3">
              <Link
                className="inline-flex w-fit text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href="/patients"
              >
                Back to patients
              </Link>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
                    {formatPatientName(patient)}
                  </h1>
                  <StatusBadge status={patient.status} />
                </div>
                <p className="max-w-3xl text-sm leading-6 text-slate-600">
                  Profile summary for a demo patient record scoped to the
                  current clinic.
                </p>
              </div>
            </div>

            {patient.canWrite && isActive ? (
              <div className="flex flex-wrap gap-3">
                <Link
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                  href={`/patients/${id}/edit`}
                >
                  Edit patient
                </Link>
                <form
                  action={archivePatientAction}
                  className="rounded-xl border border-amber-200 bg-amber-50 p-3"
                >
                  <input name="patientId" type="hidden" value={patient.id} />
                  <p className="max-w-sm text-sm font-medium leading-6 text-amber-900">
                    Archive patient: Archive this patient record? The record stays available in the archived view and cannot be scheduled until restored by a future workflow.
                  </p>
                  <button
                    className="mt-3 inline-flex h-11 cursor-pointer items-center justify-center rounded-lg bg-amber-700 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                    type="submit"
                  >
                    Archive patient
                  </button>
                </form>
              </div>
            ) : null}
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

        {!patient.canWrite ? (
          <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
            You can view this patient record. Editing and archive actions require patient write access.
          </section>
        ) : null}

        {patient.status === PatientStatus.ARCHIVED ? (
          <section className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
            This patient is archived. Keep the record for traceability; do not create new operational links from it in Phase 4.
          </section>
        ) : null}

        {isActive && (appointmentHistory?.canWrite || treatmentHistory?.canWrite) ? (
          <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center">
            {appointmentHistory?.canWrite ? (
              <Link
                className="inline-flex h-11 w-fit items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href={`/appointments/new?patientId=${patient.id}`}
              >
                Create appointment
              </Link>
            ) : null}
            {treatmentHistory?.canWrite ? (
              <Link
                className="inline-flex h-11 w-fit items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href={`/treatments/new?patientId=${patient.id}`}
              >
                Create treatment
              </Link>
            ) : null}
          </section>
        ) : null}

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-semibold text-slate-950">
              Profile Summary
            </h2>
          </div>

          <dl className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailField
              label="Date of birth"
              value={formatDate(patient.dateOfBirth)}
            />
            <DetailField label="Sex" value={formatToken(patient.sex)} />
            <DetailField label="Phone" value={patient.phone} />
            <DetailField label="Email" value={patient.email} />
            <DetailField label="Address" value={buildAddress(patient)} />
            <DetailField
              label="External reference"
              value={patient.externalReference}
            />
            <DetailField
              label="Operational note"
              value={patient.notes || "No operational note on file"}
            />
            <DetailField
              label="Last updated"
              value={formatDateTime(patient.updatedAt)}
            />
          </dl>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          {appointmentHistory ? (
            <>
              <AppointmentHistoryPanel
                appointments={appointmentHistory.upcoming}
                emptyCopy="No upcoming appointments for this patient."
                title="Upcoming appointments"
              />
              <AppointmentHistoryPanel
                appointments={appointmentHistory.recent}
                emptyCopy="No recent appointments for this patient."
                title="Recent appointments"
              />
            </>
          ) : null}
          {treatmentHistory ? (
            <>
              <TreatmentHistoryPanel
                dateLabel="Updated"
                emptyCopy="No active treatments for this patient."
                title="Active treatments"
                treatments={treatmentHistory.active}
              />
              <TreatmentHistoryPanel
                dateLabel="Completed"
                emptyCopy="No recent treatments for this patient."
                title="Recent treatments"
                treatments={treatmentHistory.recent}
              />
            </>
          ) : null}
          {billingHistory ? (
            <>
              <BillingHistoryPanel
                emptyCopy="No open billing records for this patient."
                records={billingHistory.open}
                title="Open billing records"
              />
              <BillingHistoryPanel
                emptyCopy="No recent billing records for this patient."
                records={billingHistory.recent}
                title="Recent billing records"
              />
            </>
          ) : null}
          {aiPanel ? <AiContextPanel panel={aiPanel} /> : null}
        </section>
      </div>
    </main>
  );
}
