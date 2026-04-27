import Link from "next/link";

import { updateBillingPaymentAction } from "@/app/billing/actions";
import { getBillingRecordDetail } from "@/lib/billing/billing";

type BillingPaymentPageProps = {
  params: Promise<{ id: string }>;
};

function formatMoney(value: string) {
  return Number(value).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

function readDateInputValue(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

function ClosedStatePanel({ status }: { status: string }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white px-4 py-4 text-sm leading-6 text-slate-700 shadow-sm">
      {status === "PAID"
        ? "Paid records are closed in Phase 7 and cannot be edited, reopened, refunded, or corrected."
        : "Void records are closed in Phase 7 and cannot be edited, paid, reopened, refunded, deleted, or corrected."}
    </section>
  );
}

function ErrorPanel({ message }: { message: string }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
      {message}
    </section>
  );
}

async function updatePaymentFromPage(payload: FormData) {
  "use server";

  await updateBillingPaymentAction(payload);
}

export default async function BillingPaymentPage({
  params,
}: BillingPaymentPageProps) {
  const { id } = await params;
  const billingRecord = await getBillingRecordDetail(id).catch((error) => ({
    error:
      error instanceof Error
        ? error.message
        : "Billing record could not be loaded.",
  }));

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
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
                Update payment
              </h1>
              <p className="max-w-3xl text-sm leading-6 text-slate-600">
                Amount paid cannot exceed total amount.
              </p>
            </div>
          </div>
        </header>

        {"error" in billingRecord ? (
          <ErrorPanel message={billingRecord.error} />
        ) : billingRecord.status === "PAID" || billingRecord.status === "VOID" ? (
          <ClosedStatePanel status={billingRecord.status} />
        ) : (
          <form
            action={updatePaymentFromPage}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <input name="billingRecordId" type="hidden" value={billingRecord.billingRecordId} />
            <section className="grid gap-4 px-5 py-5 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:col-span-2">
                <dl className="grid gap-2 text-sm text-slate-700 sm:grid-cols-3">
                  <div className="flex items-center justify-between gap-3">
                    <dt>Total</dt>
                    <dd className="font-semibold tabular-nums text-slate-950">
                      {formatMoney(billingRecord.totalAmount)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt>Amount paid</dt>
                    <dd className="font-medium tabular-nums">
                      {formatMoney(billingRecord.amountPaid)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt>Balance due</dt>
                    <dd className="font-medium tabular-nums">
                      {formatMoney(billingRecord.balanceDue)}
                    </dd>
                  </div>
                </dl>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Amount paid
                </span>
                <input
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  max={billingRecord.totalAmount}
                  min="0"
                  name="amountPaid"
                  required
                  step="0.01"
                  type="number"
                  defaultValue={billingRecord.amountPaid}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Paid date
                </span>
                <input
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  name="paidAt"
                  type="date"
                  defaultValue={readDateInputValue(billingRecord.paidAt)}
                />
              </label>
            </section>

            <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:justify-end">
              <button
                className="inline-flex h-11 min-w-40 items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                type="submit"
              >
                Update payment
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
