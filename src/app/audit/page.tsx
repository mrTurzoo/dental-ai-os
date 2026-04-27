import Link from "next/link";

import {
  listAuditLogs,
  type AuditActionFilterOption,
  type AuditActorFilterOption,
  type AuditEntityTypeFilterOption,
  type AuditLogListRow,
  type AuditModuleScope,
} from "@/lib/audit/audit-logs";

type AuditPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const inputClassName =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

const secondaryButtonClassName =
  "inline-flex h-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200";

const moduleScopeOptions = [
  ["required", "Patient, appointment, treatment, billing, AI"],
  ["system", "Staff and settings"],
  ["all", "All audit modules"],
] as const satisfies readonly [AuditModuleScope, string][];

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function PageHeader() {
  return (
    <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
      <div className="space-y-3">
        <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-700 ring-1 ring-emerald-200">
          Owner investigation
        </span>
        <div className="space-y-2">
          <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
            Audit logs
          </h1>
          <p className="max-w-3xl text-sm leading-6 text-slate-600">
            Review who acted, what changed, when it happened, and which
            clinic-scoped record was affected.
          </p>
        </div>
      </div>
    </header>
  );
}

function AccessDeniedPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader />
        <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
          Audit log access requires owner audit permissions.
        </section>
      </div>
    </main>
  );
}

function Filters({
  actorMembershipId,
  entityType,
  action,
  entityId,
  fromDate,
  toDate,
  moduleScope,
  actorFilters,
  actionFilters,
  entityTypeFilters,
}: {
  actorMembershipId: string;
  entityType: string;
  action: string;
  entityId: string;
  fromDate: string;
  toDate: string;
  moduleScope: AuditModuleScope;
  actorFilters: AuditActorFilterOption[];
  actionFilters: AuditActionFilterOption[];
  entityTypeFilters: AuditEntityTypeFilterOption[];
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
      <form className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,160px)_minmax(0,150px)_minmax(0,150px)_auto] xl:items-end">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase text-slate-500">
            Actor
          </span>
          <select
            className={inputClassName}
            defaultValue={actorMembershipId}
            name="actorMembershipId"
          >
            <option value="">All actors</option>
            {actorFilters.map((actor) => (
              <option
                key={actor.actorMembershipId}
                value={actor.actorMembershipId}
              >
                {actor.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase text-slate-500">
            Module scope
          </span>
          <select
            className={inputClassName}
            defaultValue={moduleScope}
            name="moduleScope"
          >
            {moduleScopeOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase text-slate-500">
            Module/entity
          </span>
          <select
            className={inputClassName}
            defaultValue={entityType}
            name="entityType"
          >
            <option value="">All module entities</option>
            {entityTypeFilters.map((option) => (
              <option key={option.entityType} value={option.entityType}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase text-slate-500">
            Action
          </span>
          <select className={inputClassName} defaultValue={action} name="action">
            <option value="">All actions</option>
            {actionFilters.map((option) => (
              <option key={option.action} value={option.action}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase text-slate-500">
            Entity ID
          </span>
          <input
            className={inputClassName}
            defaultValue={entityId}
            name="entityId"
            placeholder="Record ID"
            type="search"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase text-slate-500">
            From date
          </span>
          <input
            className={inputClassName}
            defaultValue={fromDate}
            name="fromDate"
            type="date"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase text-slate-500">
            To date
          </span>
          <input
            className={inputClassName}
            defaultValue={toDate}
            name="toDate"
            type="date"
          />
        </label>

        <button className={secondaryButtonClassName} type="submit">
          Apply filters
        </button>
      </form>
    </section>
  );
}

function EntityReference({ record }: { record: AuditLogListRow }) {
  if (record.entityHref) {
    return (
      <Link
        className="font-medium text-emerald-700 underline-offset-4 hover:underline"
        href={record.entityHref}
      >
        {record.entityId}
      </Link>
    );
  }

  return <span className="font-medium text-slate-900">{record.entityId}</span>;
}

function SafeMetadataDetails({ record }: { record: AuditLogListRow }) {
  if (record.safeMetadataDetails.length === 0) {
    return <span className="text-xs font-medium text-slate-500">None</span>;
  }

  return (
    <details className="group max-w-md">
      <summary className="cursor-pointer text-sm font-semibold text-emerald-700 underline-offset-4 group-open:mb-2 hover:underline">
        Safe metadata ({record.safeMetadataDetails.length})
      </summary>
      <dl className="grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
        {record.safeMetadataDetails.map((detail) => (
          <div className="grid gap-1" key={detail.key}>
            <dt className="text-xs font-semibold uppercase text-slate-500">
              {detail.label}
            </dt>
            <dd className="break-words text-sm font-medium text-slate-900">
              {detail.value}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function AuditMobileCard({ record }: { record: AuditLogListRow }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-950">
            {record.actionLabel}
          </p>
          <p className="mt-1 text-sm text-slate-600">{record.summary}</p>
        </div>
        <span className="inline-flex w-fit rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700">
          {record.entityLabel}
        </span>
      </div>
      <dl className="mt-4 grid gap-3 text-sm text-slate-600">
        <div>
          <dt className="text-xs font-semibold uppercase text-slate-500">
            Occurred
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            {formatDateTime(record.occurredAt)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-slate-500">
            Actor
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            {record.actorLabel}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-slate-500">
            Entity ID
          </dt>
          <dd className="mt-1 break-all">
            <EntityReference record={record} />
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-slate-500">
            Details
          </dt>
          <dd className="mt-1">
            <SafeMetadataDetails record={record} />
          </dd>
        </div>
      </dl>
    </article>
  );
}

function AuditLogsTable({ records }: { records: AuditLogListRow[] }) {
  return (
    <>
      <div className="grid gap-3 p-4 md:hidden">
        {records.map((record) => (
          <AuditMobileCard key={record.auditLogId} record={record} />
        ))}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full text-left text-sm">
          <caption className="sr-only">Clinic-scoped audit logs</caption>
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Occurred</th>
              <th className="px-4 py-3">Module/entity</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Summary</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Entity ID</th>
              <th className="px-4 py-3">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {records.map((record) => (
              <tr
                className="align-top transition-colors duration-200 hover:bg-slate-50"
                key={record.auditLogId}
              >
                <td className="whitespace-nowrap px-4 py-4 font-medium text-slate-950">
                  {formatDateTime(record.occurredAt)}
                </td>
                <td className="px-4 py-4 text-slate-700">
                  {record.entityLabel}
                </td>
                <td className="px-4 py-4">
                  <span className="inline-flex w-fit rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700">
                    {record.actionLabel}
                  </span>
                </td>
                <td className="max-w-md px-4 py-4 text-slate-700">
                  {record.summary}
                </td>
                <td className="px-4 py-4 text-slate-700">
                  {record.actorLabel}
                </td>
                <td className="max-w-[180px] break-all px-4 py-4">
                  <EntityReference record={record} />
                </td>
                <td className="px-4 py-4">
                  <SafeMetadataDetails record={record} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default async function AuditPage({ searchParams }: AuditPageProps) {
  const queryParams = searchParams ? await searchParams : {};
  const data = await listAuditLogs(queryParams).catch(() => null);

  if (!data) {
    return <AccessDeniedPage />;
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader />
        <Filters
          action={data.action}
          actionFilters={data.actionFilters}
          actorFilters={data.actorFilters}
          actorMembershipId={data.actorMembershipId}
          entityId={data.entityId}
          entityType={data.entityType}
          entityTypeFilters={data.entityTypeFilters}
          fromDate={data.fromDate}
          moduleScope={data.moduleScope}
          toDate={data.toDate}
        />
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-1 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                Audit events
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Showing up to {data.resultLimit} newest matching records.
              </p>
            </div>
            <p className="text-sm font-medium text-slate-600">
              {data.auditLogs.length} shown
            </p>
          </div>
          {data.auditLogs.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm font-semibold text-slate-950">
                No audit logs found
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                Adjust the filters to review matching clinic events.
              </p>
            </div>
          ) : (
            <AuditLogsTable records={data.auditLogs} />
          )}
        </section>
      </div>
    </main>
  );
}
