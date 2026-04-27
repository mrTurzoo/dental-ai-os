import { AiArtifactStatus } from "@prisma/client";
import Link from "next/link";

import { AiReviewActions } from "@/app/ai/_components/ai-review-actions";
import {
  getAiArtifactDetail,
  type AiArtifactDetail,
} from "@/lib/ai/ai-artifacts";

type AiDraftDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const successNotices = {
  requested: "AI draft requested.",
  approved: "AI draft approved.",
  rejected: "AI draft rejected.",
  discarded: "AI draft discarded.",
} as const;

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

function StatusBadge({ artifact }: { artifact: AiArtifactDetail }) {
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

function ContextBadges({ artifact }: { artifact: AiArtifactDetail }) {
  const badges = [
    artifact.context.patientId
      ? `Patient ${artifact.context.patientId}`
      : null,
    artifact.context.appointmentId
      ? `Appointment ${artifact.context.appointmentId}`
      : null,
    artifact.context.treatmentId
      ? `Treatment ${artifact.context.treatmentId}`
      : null,
  ].filter(Boolean);

  if (badges.length === 0) {
    badges.push("No linked context");
  }

  return (
    <div className="flex flex-wrap gap-2">
      {badges.map((badge) => (
        <span
          className="inline-flex w-fit items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700"
          key={badge}
        >
          {badge}
        </span>
      ))}
    </div>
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

function AccessDeniedPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <Link
            className="inline-flex w-fit text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
            href="/ai"
          >
            Back to AI drafts
          </Link>
          <h1 className="mt-3 text-[28px] font-semibold leading-tight text-slate-950">
            AI draft
          </h1>
        </header>
        <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
          AI draft access requires AI permissions.
        </section>
      </div>
    </main>
  );
}

function ClosedState({ artifact }: { artifact: AiArtifactDetail }) {
  if (artifact.status === AiArtifactStatus.GENERATED) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
        Review controls require AI review permissions.
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
      This AI draft is {artifact.statusLabel.toLowerCase()}.
      {artifact.reviewedBy ? ` Reviewed by ${artifact.reviewedBy}.` : ""}
      {artifact.reviewedAt ? ` Closed ${formatDateTime(artifact.reviewedAt)}.` : ""}
    </section>
  );
}

export default async function AiDraftDetailPage({
  params,
  searchParams,
}: AiDraftDetailPageProps) {
  const { id } = await params;
  const queryParams = searchParams ? await searchParams : {};
  const notice = readSuccessNotice(queryParams.status);
  const artifact = await getAiArtifactDetail(id).catch(() => null);

  if (!artifact) {
    return <AccessDeniedPage />;
  }

  const showReviewActions =
    artifact.status === AiArtifactStatus.GENERATED &&
    artifact.canApprove &&
    artifact.canReject &&
    artifact.canDiscard;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="space-y-4">
            <Link
              className="inline-flex w-fit text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
              href="/ai"
            >
              Back to AI drafts
            </Link>
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
                    {artifact.artifactTypeLabel}
                  </h1>
                  <StatusBadge artifact={artifact} />
                </div>
                <ContextBadges artifact={artifact} />
              </div>
              <dl className="grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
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
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold uppercase text-slate-500">
                    Updated
                  </dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {formatDateTime(artifact.updatedAt)}
                  </dd>
                </div>
              </dl>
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

        <DraftOnlyNotice />

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-semibold text-slate-950">
              Generated draft
            </h2>
          </div>
          <div className="p-5">
            <div className="whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-800">
              {artifact.outputText}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-semibold text-slate-950">
              Review status
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Approval marks this artifact reviewed; it does not update patient, appointment, treatment, billing, or communication records.
            </p>
          </div>
          <div className="p-5">
            {showReviewActions ? (
              <AiReviewActions artifactId={artifact.artifactId} />
            ) : (
              <ClosedState artifact={artifact} />
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-semibold text-slate-950">
              sanitized provenance
            </h2>
          </div>
          <dl className="grid gap-5 p-5 text-sm text-slate-700 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase text-slate-500">
                Input category
              </dt>
              <dd className="mt-1 font-medium text-slate-900">
                {artifact.context.label}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-slate-500">
                Artifact type
              </dt>
              <dd className="mt-1 font-medium text-slate-900">
                {artifact.artifactTypeLabel}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-slate-500">
                Linked safe IDs
              </dt>
              <dd className="mt-1 break-words font-medium text-slate-900">
                {[
                  artifact.context.patientId
                    ? `patient=${artifact.context.patientId}`
                    : null,
                  artifact.context.appointmentId
                    ? `appointment=${artifact.context.appointmentId}`
                    : null,
                  artifact.context.treatmentId
                    ? `treatment=${artifact.context.treatmentId}`
                    : null,
                ]
                  .filter(Boolean)
                  .join("; ") || "none"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-slate-500">
                Sanitized prompt snapshot label
              </dt>
              <dd className="mt-1 break-words font-medium text-slate-900">
                {artifact.sanitizedPromptSnapshot}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-slate-500">
                Request token
              </dt>
              <dd className="mt-1 break-words font-medium text-slate-900">
                {artifact.artifactId}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </main>
  );
}
