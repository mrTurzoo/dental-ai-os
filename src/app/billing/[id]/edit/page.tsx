import Link from "next/link";

import { updateBillingRecordAction } from "@/app/billing/actions";
import { BillingForm } from "@/app/billing/_components/billing-form";
import {
  getBillingFormOptions,
  getBillingRecordFormData,
} from "@/lib/billing/billing";

type EditBillingPageProps = {
  params: Promise<{ id: string }>;
};

function ClosedStatePanel({ message }: { message: string }) {
  return (
    <section className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900 shadow-sm">
      {message}
    </section>
  );
}

function EditBillingShell({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="space-y-3">
            <Link
              className="inline-flex w-fit text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
              href={`/billing/${id}`}
            >
              Back to billing record
            </Link>
            <div className="space-y-2">
              <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
                Edit billing record
              </h1>
              <p className="max-w-3xl text-sm leading-6 text-slate-600">
                Draft billing records can update source links, line items,
                record-level adjustments, and the Operational billing note.
              </p>
            </div>
          </div>
        </header>

        {children}
      </div>
    </main>
  );
}

export default async function EditBillingPage({ params }: EditBillingPageProps) {
  const { id } = await params;
  const billingRecord = await getBillingRecordFormData(id).catch((error) => ({
    error:
      error instanceof Error
        ? error.message
        : "Billing record could not be saved.",
  }));

  if ("error" in billingRecord) {
    return (
      <EditBillingShell id={id}>
        <ClosedStatePanel message={billingRecord.error} />
      </EditBillingShell>
    );
  }

  const options = await getBillingFormOptions({
    patientId: billingRecord.patientId,
  });

  return (
    <EditBillingShell id={id}>
      <BillingForm
        action={updateBillingRecordAction}
        billingRecord={billingRecord}
        mode="edit"
        options={options}
        submitLabel="Save billing record"
      />
    </EditBillingShell>
  );
}
