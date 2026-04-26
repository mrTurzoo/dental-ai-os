import Link from "next/link";

import { createTreatmentAction } from "@/app/treatments/actions";
import { TreatmentForm } from "@/app/treatments/_components/treatment-form";
import { getTreatmentFormOptions } from "@/lib/treatments/treatments";

type NewTreatmentPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function readSingleParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function ErrorPanel({ message }: { message: string }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
      {message}
    </section>
  );
}

export default async function NewTreatmentPage({
  searchParams,
}: NewTreatmentPageProps) {
  const queryParams = searchParams ? await searchParams : {};
  const patientId = readSingleParam(queryParams.patientId);
  const appointmentId = readSingleParam(queryParams.appointmentId);
  const options = await getTreatmentFormOptions({
    patientId: patientId || undefined,
    appointmentId: appointmentId || undefined,
  }).catch((error) => ({
    error:
      error instanceof Error
        ? error.message
        : "Treatment record could not be saved.",
  }));

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="space-y-3">
            <Link
              className="inline-flex w-fit text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
              href="/treatments"
            >
              Back to treatments
            </Link>
            <div className="space-y-2">
              <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
                Create treatment
              </h1>
              <p className="max-w-3xl text-sm leading-6 text-slate-600">
                Create a planned treatment record for an active clinic patient.
              </p>
            </div>
          </div>
        </header>

        {"error" in options ? (
          <ErrorPanel message={options.error} />
        ) : (
          <TreatmentForm
            action={createTreatmentAction}
            defaults={{
              patientId: patientId || undefined,
              appointmentId: appointmentId || undefined,
            }}
            mode="create"
            options={options}
            submitLabel="Create treatment"
          />
        )}
      </div>
    </main>
  );
}
