import Link from "next/link";

import { createBillingRecordAction } from "@/app/billing/actions";
import { BillingForm } from "@/app/billing/_components/billing-form";
import { getBillingFormOptions } from "@/lib/billing/billing";

type NewBillingPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function readSingleParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function ErrorPanel({ message }: { message: string }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
      {message}
    </section>
  );
}

export default async function NewBillingPage({
  searchParams,
}: NewBillingPageProps) {
  const queryParams = searchParams ? await searchParams : {};
  const patientId = readSingleParam(queryParams.patientId);
  const treatmentId = readSingleParam(queryParams.treatmentId);
  const appointmentId = readSingleParam(queryParams.appointmentId);
  const options = await getBillingFormOptions({
    patientId: patientId || undefined,
    treatmentId: treatmentId || undefined,
    appointmentId: appointmentId || undefined,
  }).catch((error) => ({
    error:
      error instanceof Error
        ? error.message
        : "Billing record could not be saved.",
  }));

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="space-y-3">
            <Link
              className="inline-flex w-fit text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
              href="/billing"
            >
              Back to billing
            </Link>
            <div className="space-y-2">
              <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
                Create billing record
              </h1>
              <p className="max-w-3xl text-sm leading-6 text-slate-600">
                New billing records start as DRAFT.
              </p>
            </div>
          </div>
        </header>

        {"error" in options ? (
          <ErrorPanel message={options.error} />
        ) : (
          <BillingForm
            action={createBillingRecordAction}
            defaults={{
              patientId: patientId || undefined,
              treatmentId: treatmentId || undefined,
              appointmentId: appointmentId || undefined,
            }}
            mode="create"
            options={options}
            submitLabel="Create billing record"
          />
        )}
      </div>
    </main>
  );
}
