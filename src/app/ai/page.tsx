import { AiArtifactStatus, AiArtifactType } from "@prisma/client";
import Link from "next/link";

import {
  listAiArtifacts,
  type AiArtifactListItem,
} from "@/lib/ai/ai-artifacts";

type AiPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const inputClassName =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

const primaryButtonClassName =
  "inline-flex h-11 items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200";

const secondaryButtonClassName =
  "inline-flex h-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200";

const statusOptions = [
  ["", "All statuses"],
  [AiArtifactStatus.GENERATED, "Generated"],
  [AiArtifactStatus.APPROVED, "Approved"],
  [AiArtifactStatus.REJECTED, "Rejected"],
  [AiArtifactStatus.DISCARDED, "Discarded"],
] as const;

const artifactTypeOptions = [
  ["", "All draft types"],
  [AiArtifactType.INTERNAL_HANDOFF, "Internal handoff summary"],
  [AiArtifactType.FOLLOW_UP_DRAFT, "Follow-up draft"],
  [AiArtifactType.VISIT_SUMMARY, "Visit/workflow summary"],
  [AiArtifactType.NOTE_CLEANUP, "Note cleanup draft"],
  [AiArtifactType.NEXT_STEP_CHECKLIST, "Next-step checklist"],
] as const;

const contextTypeOptions = [
  ["", "All context"],
  ["PATIENT", "Patients"],
  ["APPOINTMENT", "Appointments"],
  ["TREATMENT", "Treatments"],
  ["NONE", "No linked context"],
] as const;

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function statusClassName(status: AiArtifactStatus) {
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

function StatusBadge({ artifact }: { artifact: AiArtifactListItem }) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-md border px-2 py-1 text-xs font-semibold ${statusClassName(
        artifact.status,
      )}`}
    >
      {artifact.statusLabel}
    </span>
  );
}

function ContextBadge({ artifact }: { artifact: AiArtifactListItem }) {
  return (
    <span className="inline-flex w-fit items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700">
      {artifact.context.label}
    </span>
  );
}

function DraftOnlyNotice() {
  return (
    <section className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
      <p>AI-generated draft for staff review only.</p>
      <p className="mt-1">
        Requires human review and approval before operational use.
      </p>
    </section>
  );
}

function PageHeader({ canRequest }: { canRequest: boolean }) {
  return (
    <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-3">
          <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-700 ring-1 ring-emerald-200">
            AI assistant
          </span>
          <div className="space-y-2">
            <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
              AI draft review
            </h1>
            <p className="max-w-3xl text-sm leading-6 text-slate-600">
              Request and review bounded operational drafts for authorized
              clinic staff.
            </p>
          </div>
        </div>
        {canRequest ? (
          <Link className={primaryButtonClassName} href="/ai/new">
            Request AI draft
          </Link>
        ) : null}
      </div>
    </header>
  );
}

function AccessDeniedPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader canRequest={false} />
        <DraftOnlyNotice />
        <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
          AI draft access requires AI permissions.
        </section>
      </div>
    </main>
  );
}

function Filters({
  status,
  artifactType,
  contextType,
  requesterMembershipId,
  requesterFilters,
}: {
  status: string;
  artifactType: string;
  contextType: string;
  requesterMembershipId: string;
  requesterFilters: Array<{ staffMembershipId: string; label: string }>;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
      <form className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] xl:items-end">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase text-slate-500">
            Status
          </span>
          <select className={inputClassName} defaultValue={status} name="status">
            {statusOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase text-slate-500">
            Draft type
          </span>
          <select
            className={inputClassName}
            defaultValue={artifactType}
            name="artifactType"
          >
            {artifactTypeOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase text-slate-500">
            Context
          </span>
          <select
            className={inputClassName}
            defaultValue={contextType}
            name="contextType"
          >
            {contextTypeOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase text-slate-500">
            Requester
          </span>
          <select
            className={inputClassName}
            defaultValue={requesterMembershipId}
            name="requesterMembershipId"
          >
            <option value="">All requesters</option>
            {requesterFilters.map((requester) => (
              <option
                key={requester.staffMembershipId}
                value={requester.staffMembershipId}
              >
                {requester.label}
              </option>
            ))}
          </select>
        </label>

        <button className={secondaryButtonClassName} type="submit">
          Apply filters
        </button>
      </form>
    </section>
  );
}

function AiDraftMobileCard({ artifact }: { artifact: AiArtifactListItem }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-950">
            {artifact.artifactTypeLabel}
          </p>
          <p className="mt-1 text-sm text-slate-600">{artifact.inputSummary}</p>
        </div>
        <StatusBadge artifact={artifact} />
      </div>
      <div className="mt-3">
        <ContextBadge artifact={artifact} />
      </div>
      <dl className="mt-4 grid gap-3 text-sm text-slate-600">
        <div>
          <dt className="text-xs font-semibold uppercase text-slate-500">
            Requested by
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            {artifact.requestedBy}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-slate-500">
            Reviewer
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            {artifact.reviewedBy ?? "Pending"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-slate-500">
            Updated
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            {formatDateTime(artifact.updatedAt)}
          </dd>
        </div>
      </dl>
      <Link
        className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
        href={artifact.href}
      >
        View AI draft
      </Link>
    </article>
  );
}

function AiDraftTable({ artifacts }: { artifacts: AiArtifactListItem[] }) {
  return (
    <>
      <div className="grid gap-3 p-4 md:hidden">
        {artifacts.map((artifact) => (
          <AiDraftMobileCard artifact={artifact} key={artifact.artifactId} />
        ))}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full text-left text-sm">
          <caption className="sr-only">Clinic-scoped AI drafts</caption>
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Draft</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Context</th>
              <th className="px-4 py-3">Requested by</th>
              <th className="px-4 py-3">Reviewer</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {artifacts.map((artifact) => (
              <tr
                className="align-top transition-colors duration-200 hover:bg-slate-50"
                key={artifact.artifactId}
              >
                <td className="max-w-sm px-4 py-4 text-slate-700">
                  {artifact.inputSummary}
                </td>
                <td className="px-4 py-4 font-medium text-slate-950">
                  {artifact.artifactTypeLabel}
                </td>
                <td className="px-4 py-4">
                  <StatusBadge artifact={artifact} />
                </td>
                <td className="px-4 py-4">
                  <ContextBadge artifact={artifact} />
                </td>
                <td className="px-4 py-4 text-slate-700">
                  {artifact.requestedBy}
                </td>
                <td className="px-4 py-4 text-slate-700">
                  {artifact.reviewedBy ?? "Pending"}
                </td>
                <td className="px-4 py-4 text-slate-700">
                  {formatDateTime(artifact.updatedAt)}
                </td>
                <td className="px-4 py-4">
                  <Link
                    className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                    href={artifact.href}
                  >
                    View AI draft
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default async function AiPage({ searchParams }: AiPageProps) {
  const queryParams = searchParams ? await searchParams : {};
  const data = await listAiArtifacts(queryParams).catch(() => null);

  if (!data) {
    return <AccessDeniedPage />;
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader canRequest={data.canRequest} />
        <DraftOnlyNotice />
        <Filters
          artifactType={data.artifactType}
          contextType={data.contextType}
          requesterFilters={data.requesterFilters}
          requesterMembershipId={data.requesterMembershipId}
          status={data.status}
        />
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-1 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                AI drafts
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Showing up to 50 matching artifacts.
              </p>
            </div>
            <p className="text-sm font-medium text-slate-600">
              {data.artifacts.length} shown
            </p>
          </div>
          {data.artifacts.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm font-semibold text-slate-950">
                No AI drafts awaiting review
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                Request a bounded operational draft, or adjust the filters to
                review generated, approved, rejected, or discarded artifacts for
                this clinic.
              </p>
              {data.canRequest ? (
                <Link className={`${primaryButtonClassName} mt-5`} href="/ai/new">
                  Request AI draft
                </Link>
              ) : null}
            </div>
          ) : (
            <AiDraftTable artifacts={data.artifacts} />
          )}
        </section>
      </div>
    </main>
  );
}
