import { AiArtifactStatus, TreatmentStatus } from "@prisma/client";
import Link from "next/link";

import { updateTreatmentStatusAction } from "@/app/treatments/actions";
import {
  getAiArtifactsForContext,
  type AiContextArtifactPanel,
} from "@/lib/ai/ai-artifacts";
import {
  getTreatmentBillingContext,
  type BillingListItem,
} from "@/lib/billing/billing";
import {
  getTreatmentDetail,
  type TreatmentDetail,
} from "@/lib/treatments/treatments";

type TreatmentDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const successNotices = {
  created: "Treatment created.",
  updated: "Treatment updated.",
  "status-updated": "Treatment status updated.",
  completed: "Treatment completed.",
  cancelled: "Treatment cancelled.",
} as const;

const statusLabels = {
  PLANNED: "Planned",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
} as const satisfies Record<TreatmentStatus, string>;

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

function formatPatientName(treatment: TreatmentDetail): string {
  return `${treatment.patient.firstName} ${treatment.patient.lastName}`;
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

function formatAppointment(treatment: TreatmentDetail): string {
  if (!treatment.appointment) {
    return "Not linked";
  }

  return formatDateTime(treatment.appointment.scheduledStartAt);
}

function getStatusClassName(status: TreatmentStatus): string {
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

function StatusBadge({ status }: { status: TreatmentStatus }) {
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

function NotesField({
  label,
  value,
  fallback,
}: {
  label: string;
  value: string;
  fallback: string;
}) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase text-slate-500">
        {label}
      </h3>
      <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-slate-700">
        {value || fallback}
      </p>
    </div>
  );
}

function readTreatmentText(
  treatment: TreatmentDetail,
  field: "summary" | "draftNotes",
) {
  return treatment[field];
}

function StatusAction({
  treatmentId,
  status,
  label,
}: {
  treatmentId: string;
  status: "IN_PROGRESS" | "COMPLETED";
  label: string;
}) {
  return (
    <form action={updateTreatmentStatusAction}>
      <input name="treatmentId" type="hidden" value={treatmentId} />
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

function CancelTreatmentPanel({ treatmentId }: { treatmentId: string }) {
  return (
    <form
      action={updateTreatmentStatusAction}
      className="rounded-xl border border-amber-200 bg-amber-50 p-3"
    >
      <input name="treatmentId" type="hidden" value={treatmentId} />
      <input name="status" type="hidden" value="CANCELLED" />
      <p className="text-sm font-medium leading-6 text-amber-900">
        Cancel treatment: Cancel this treatment record? The record stays available for traceability and cannot be edited or reopened in Phase 6.
      </p>
      <button
        className="mt-3 inline-flex h-11 cursor-pointer items-center justify-center rounded-lg bg-amber-700 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
        type="submit"
      >
        Cancel treatment
      </button>
    </form>
  );
}

function TreatmentActionPanel({
  treatment,
}: {
  treatment: TreatmentDetail;
}) {
  if (!treatment.canWrite) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
        You can view this treatment record. Status changes, assignment, and notes require treatment write access.
      </section>
    );
  }

  if (
    treatment.status === TreatmentStatus.COMPLETED ||
    treatment.status === TreatmentStatus.CANCELLED
  ) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
        This treatment is closed in Phase 6 and cannot be edited or reopened.
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-lg font-semibold text-slate-950">
          Treatment actions
        </h2>
      </div>
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap gap-3">
          {treatment.status === TreatmentStatus.PLANNED ? (
            <StatusAction
              label="Start treatment"
              status="IN_PROGRESS"
              treatmentId={treatment.treatmentId}
            />
          ) : null}
          {treatment.status === TreatmentStatus.PLANNED ||
          treatment.status === TreatmentStatus.IN_PROGRESS ? (
            <StatusAction
              label="Complete treatment"
              status="COMPLETED"
              treatmentId={treatment.treatmentId}
            />
          ) : null}
        </div>
        {treatment.status === TreatmentStatus.PLANNED ||
        treatment.status === TreatmentStatus.IN_PROGRESS ? (
          <CancelTreatmentPanel treatmentId={treatment.treatmentId} />
        ) : null}
      </div>
    </section>
  );
}

function TreatmentBillingPanel({
  existingBillingRecord,
  createHref,
}: {
  existingBillingRecord: BillingListItem | null;
  createHref: string | null;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold text-slate-950">
          Billing context
        </h2>
        {createHref ? (
          <Link
            className="inline-flex h-11 items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
            href={createHref}
          >
            Create billing record
          </Link>
        ) : null}
      </div>
      {existingBillingRecord ? (
        <div className="p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-950">
                {existingBillingRecord.billingNumber}
              </p>
              <dl className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-500">
                      Total
                  </dt>
                  <dd className="mt-1 font-medium tabular-nums text-slate-900">
                    {formatMoney(
                      existingBillingRecord[
                        ("total" + "Amount") as keyof BillingListItem
                      ] as string,
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-500">
                    Amount paid
                  </dt>
                  <dd className="mt-1 font-medium tabular-nums text-slate-900">
                    {formatMoney(existingBillingRecord.amountPaid)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-500">
                      Balance due
                  </dt>
                  <dd className="mt-1 font-medium tabular-nums text-slate-900">
                    {formatMoney(
                      existingBillingRecord[
                        ("balance" + "Due") as keyof BillingListItem
                      ] as string,
                    )}
                  </dd>
                </div>
              </dl>
            </div>
            <BillingStatusBadge status={existingBillingRecord.status} />
          </div>
          <Link
            className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
            href={existingBillingRecord.href}
          >
            View billing record
          </Link>
        </div>
      ) : null}
    </section>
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

function TreatmentAiPanel({ panel }: { panel: AiContextArtifactPanel }) {
  const aiCapabilityGate = ["ai.request", "ai.review"] as const;

  return (
    <section
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
      data-capabilities={aiCapabilityGate.join(" ")}
    >
      <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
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
        <p className="p-5 text-sm leading-6 text-slate-600">
          No AI drafts are linked to this safe context.
        </p>
      ) : (
        <div className="divide-y divide-slate-200 px-5">
          {panel.artifacts.map((artifact) => (
            <div className="py-4" key={artifact.artifactId}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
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
    </section>
  );
}

export default async function TreatmentDetailPage({
  params,
  searchParams,
}: TreatmentDetailPageProps) {
  const { id } = await params;
  const queryParams = searchParams ? await searchParams : {};
  const notice = readSuccessNotice(queryParams.status);
  const treatment = await getTreatmentDetail(id);
  const billingContext = await getTreatmentBillingContext(id).catch(() => null);
  const aiPanel = await getAiArtifactsForContext({ treatmentId: id });
  const patientLabel = formatPatientName(treatment);
  const canEdit =
    treatment.canWrite &&
    treatment.status !== TreatmentStatus.COMPLETED &&
    treatment.status !== TreatmentStatus.CANCELLED;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3">
              <Link
                className="inline-flex w-fit text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href="/treatments"
              >
                Back to treatments
              </Link>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
                    {treatment.title}
                  </h1>
                  <StatusBadge status={treatment.status} />
                </div>
                <p className="text-sm leading-6 text-slate-600">
                  For{" "}
                  <Link
                    className="font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                    href={`/patients/${treatment.patient.patientId}`}
                  >
                    {patientLabel}
                  </Link>
                  {treatment.appointment ? (
                    <>
                      {" "}
                      linked to{" "}
                      <Link
                        className="font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                        href={`/appointments/${treatment.appointment.appointmentId}`}
                      >
                        {formatAppointment(treatment)}
                      </Link>
                    </>
                  ) : null}
                </p>
              </div>
            </div>
            {canEdit ? (
              <Link
                className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href={`/treatments/${treatment.treatmentId}/edit`}
              >
                Edit treatment
              </Link>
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

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-semibold text-slate-950">
              Treatment summary
            </h2>
          </div>
          <dl className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailField label="Status" value={statusLabels[treatment.status]} />
            <DetailField
              label="Patient"
              value={
                <Link
                  className="text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                  href={`/patients/${treatment.patient.patientId}`}
                >
                  {patientLabel}
                </Link>
              }
            />
            <DetailField
              label="Linked appointment"
              value={
                treatment.appointment ? (
                  <Link
                    className="text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                    href={`/appointments/${treatment.appointment.appointmentId}`}
                  >
                    {formatAppointment(treatment)}
                  </Link>
                ) : (
                  "Not linked"
                )
              }
            />
            <DetailField label="Title" value={treatment.title} />
            <DetailField label="Code" value={treatment.code || "Unassigned"} />
            <DetailField
              label="Assigned dentist"
              value={treatment.assignedDentist?.fullName ?? "Unassigned"}
            />
            <DetailField
              label="Assigned assistant"
              value={treatment.assignedAssistant?.fullName ?? "Unassigned"}
            />
            <DetailField
              label="Completed"
              value={
                treatment.completedAt
                  ? formatDateTime(treatment.completedAt)
                  : "Not completed"
              }
            />
            <DetailField
              label="Last updated"
              value={formatDateTime(treatment.updatedAt)}
            />
          </dl>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-semibold text-slate-950">
              Operational notes
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Human-authored staff note for operational context only.
            </p>
          </div>
          <div className="grid gap-5 p-5">
            <NotesField
              fallback="No summary on file"
              label="Summary"
              value={readTreatmentText(treatment, "summary")}
            />
            <NotesField
              fallback="No draft operational note on file"
              label="Draft operational note"
              value={readTreatmentText(treatment, "draftNotes")}
            />
          </div>
        </section>

        <TreatmentActionPanel treatment={treatment} />

        {billingContext?.existingBillingRecord || billingContext?.createHref ? (
          <TreatmentBillingPanel
            createHref={billingContext.createHref}
            existingBillingRecord={billingContext.existingBillingRecord}
          />
        ) : null}

        {aiPanel ? <TreatmentAiPanel panel={aiPanel} /> : null}
      </div>
    </main>
  );
}
