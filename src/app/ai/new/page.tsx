import Link from "next/link";

import { AiRequestForm } from "@/app/ai/_components/ai-request-form";
import { getAiDraftRequestOptions } from "@/lib/ai/ai-artifacts";

type NewAiDraftPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function readSingleParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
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
            Request AI draft
          </h1>
        </header>
        <DraftOnlyNotice />
        <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
          AI draft access requires AI permissions.
        </section>
      </div>
    </main>
  );
}

export default async function NewAiDraftPage({
  searchParams,
}: NewAiDraftPageProps) {
  const queryParams = searchParams ? await searchParams : {};
  const options = await getAiDraftRequestOptions().catch(() => null);

  if (!options) {
    return <AccessDeniedPage />;
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="space-y-3">
            <Link
              className="inline-flex w-fit text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
              href="/ai"
            >
              Back to AI drafts
            </Link>
            <div className="space-y-2">
              <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
                Request AI draft
              </h1>
              <p className="max-w-3xl text-sm leading-6 text-slate-600">
                Select a supported draft type and optional bounded clinic
                context for staff review.
              </p>
            </div>
          </div>
        </header>
        <DraftOnlyNotice />
        <AiRequestForm
          defaults={{
            patientId: readSingleParam(queryParams.patientId),
            appointmentId: readSingleParam(queryParams.appointmentId),
            treatmentId: readSingleParam(queryParams.treatmentId),
          }}
          options={options}
        />
      </div>
    </main>
  );
}
