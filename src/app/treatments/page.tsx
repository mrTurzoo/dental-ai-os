import { TreatmentStatus } from "@prisma/client";
import Link from "next/link";

import {
  listTreatments,
  type TreatmentListItem,
} from "@/lib/treatments/treatments";

type TreatmentsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const statusLabels = {
  PLANNED: "Planned",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
} as const satisfies Record<TreatmentStatus, string>;

const inputClassName =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

const secondaryButtonClassName =
  "inline-flex h-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200";

const primaryButtonClassName =
  "inline-flex h-11 items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200";

function readSingleParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function formatPatientName(treatment: TreatmentListItem): string {
  return `${treatment.patient.firstName} ${treatment.patient.lastName}`;
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function formatAppointment(treatment: TreatmentListItem): string {
  if (!treatment.appointment) {
    return "Not linked";
  }

  return formatDateTime(treatment.appointment.scheduledStartAt);
}

function formatAssignedStaff(treatment: TreatmentListItem): string {
  const names = [
    treatment.assignedDentist?.fullName,
    treatment.assignedAssistant?.fullName,
  ].filter(Boolean);

  return names.length > 0 ? names.join(", ") : "Unassigned";
}

function formatTreatmentLabel(treatment: TreatmentListItem): string {
  return treatment.code
    ? `${treatment.title} (${treatment.code})`
    : treatment.title;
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

function AccessDeniedPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3">
              <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-700 ring-1 ring-emerald-200">
                Treatments
              </span>
              <div className="space-y-2">
                <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
                  Treatment records
                </h1>
                <p className="max-w-3xl text-sm leading-6 text-slate-600">
                  Track treatment status, assignment, and operational notes for clinic patients.
                </p>
              </div>
            </div>
          </div>
        </header>

        <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
          Treatment access requires clinical treatment permissions.
        </section>
      </div>
    </main>
  );
}

function TreatmentMobileCard({
  treatment,
}: {
  treatment: TreatmentListItem;
}) {
  return (
    <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-950">
            {formatPatientName(treatment)}
          </p>
          <h3 className="mt-1 font-semibold text-slate-950">
            {formatTreatmentLabel(treatment)}
          </h3>
        </div>
        <StatusBadge status={treatment.status} />
      </div>

      <dl className="mt-4 grid gap-3 text-sm text-slate-600">
        <div>
          <dt className="text-xs font-semibold uppercase text-slate-500">
            Linked appointment
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            {formatAppointment(treatment)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-slate-500">
            Assigned staff
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            {formatAssignedStaff(treatment)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-slate-500">
            Updated
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            {formatDateTime(treatment.updatedAt)}
          </dd>
        </div>
      </dl>

      <Link
        className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
        href={`/treatments/${treatment.treatmentId}`}
      >
        View treatment
      </Link>
    </article>
  );
}

export default async function TreatmentsPage({
  searchParams,
}: TreatmentsPageProps) {
  const queryParams = searchParams ? await searchParams : {};
  const status = readSingleParam(queryParams.status);
  const assignedStaffMembershipId = readSingleParam(
    queryParams.assignedStaffMembershipId,
  );
  const q = readSingleParam(queryParams.q);
  const data = await listTreatments({
    status,
    assignedStaffMembershipId,
    query: q,
  }).catch(() => null);

  if (!data) {
    return <AccessDeniedPage />;
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3">
              <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-700 ring-1 ring-emerald-200">
                Treatments
              </span>
              <div className="space-y-2">
                <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
                  Treatment records
                </h1>
                <p className="max-w-3xl text-sm leading-6 text-slate-600">
                  Track treatment status, assignment, and operational notes for clinic patients.
                </p>
              </div>
            </div>
            {data.canWrite ? (
              <Link className={primaryButtonClassName} href="/treatments/new">
                Create treatment
              </Link>
            ) : null}
          </div>
        </header>

        {!data.canWrite ? (
          <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
            You can view treatments. Status changes and notes require treatment write access.
          </section>
        ) : null}

        <section className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <form className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] xl:items-end">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase text-slate-500">
                Status
              </span>
              <select
                className={inputClassName}
                defaultValue={data.status}
                name="status"
              >
                <option value="">All statuses</option>
                {Object.values(TreatmentStatus).map((treatmentStatus) => (
                  <option key={treatmentStatus} value={treatmentStatus}>
                    {statusLabels[treatmentStatus]}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase text-slate-500">
                Search
              </span>
              <input
                className={inputClassName}
                defaultValue={data.query}
                name="q"
                placeholder="Search patient, title, or code"
                type="search"
              />
            </label>

            {data.staffFilters.length > 0 ? (
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Assigned staff
                </span>
                <select
                  className={inputClassName}
                  defaultValue={data.assignedStaffMembershipId}
                  name="assignedStaffMembershipId"
                >
                  <option value="">All assigned staff</option>
                  {data.staffFilters.map((staff) => (
                    <option
                      key={staff.staffMembershipId}
                      value={staff.staffMembershipId}
                    >
                      {staff.fullName}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <input
                name="assignedStaffMembershipId"
                type="hidden"
                value={assignedStaffMembershipId}
              />
            )}

            <button className={secondaryButtonClassName} type="submit">
              Apply filters
            </button>
          </form>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-1 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                Treatment records
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Showing up to 50 matching records.
              </p>
            </div>
            <p className="text-sm font-medium text-slate-600">
              {data.treatments.length} shown
            </p>
          </div>

          {data.treatments.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm font-semibold text-slate-950">
                No treatments found
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                Create a treatment for an active patient, or adjust the filters to review existing treatment records.
              </p>
              {data.canWrite ? (
                <Link
                  className={`${primaryButtonClassName} mt-5`}
                  href="/treatments/new"
                >
                  Create treatment
                </Link>
              ) : null}
            </div>
          ) : (
            <>
              <div className="grid gap-3 p-4 md:hidden">
                {data.treatments.map((treatment) => (
                  <TreatmentMobileCard
                    key={treatment.treatmentId}
                    treatment={treatment}
                  />
                ))}
              </div>

              <div className="hidden overflow-x-auto md:block">
                <table className="min-w-full text-left text-sm">
                  <caption className="sr-only">
                    Clinic-scoped treatment records
                  </caption>
                  <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Patient</th>
                      <th className="px-4 py-3">Treatment</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Linked appointment</th>
                      <th className="px-4 py-3">Assigned staff</th>
                      <th className="px-4 py-3">Updated</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {data.treatments.map((treatment) => (
                      <tr
                        className="align-top transition-colors duration-200 hover:bg-slate-50"
                        key={treatment.treatmentId}
                      >
                        <td className="px-4 py-4 font-medium text-slate-950">
                          {formatPatientName(treatment)}
                        </td>
                        <td className="px-4 py-4 text-slate-700">
                          {formatTreatmentLabel(treatment)}
                        </td>
                        <td className="px-4 py-4">
                          <StatusBadge status={treatment.status} />
                        </td>
                        <td className="px-4 py-4 text-slate-700">
                          {formatAppointment(treatment)}
                        </td>
                        <td className="px-4 py-4 text-slate-700">
                          {formatAssignedStaff(treatment)}
                        </td>
                        <td className="px-4 py-4 text-slate-700">
                          {formatDateTime(treatment.updatedAt)}
                        </td>
                        <td className="px-4 py-4">
                          <Link
                            className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                            href={`/treatments/${treatment.treatmentId}`}
                          >
                            View treatment
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
