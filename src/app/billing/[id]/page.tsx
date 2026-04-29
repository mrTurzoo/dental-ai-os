import Link from "next/link";

import {
  issueBillingRecordAction,
  voidBillingRecordAction,
} from "@/app/billing/actions";
import {
  getBillingRecordDetail,
  type BillingDetail,
} from "@/lib/billing/billing";

type BillingDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const successNotices = {
  created: "Billing record created.",
  updated: "Billing record updated.",
  issued: "Billing record issued.",
  "payment-updated": "Payment state updated.",
  paid: "Billing record paid.",
  voided: "Billing record voided.",
} as const;

const secondaryButtonClassName =
  "inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200";

const primaryButtonClassName =
  "inline-flex h-11 cursor-pointer items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200";

const amberButtonClassName =
  "inline-flex h-11 cursor-pointer items-center justify-center rounded-lg bg-amber-700 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200";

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

function formatPatientName(record: BillingDetail) {
  return `${record.patient.firstName} ${record.patient.lastName}`;
}

function formatMoney(value: string) {
  return Number(value).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

function formatDate(value: string | null) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function getStatusClassName(status: BillingDetail["status"]) {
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

function StatusBadge({ status }: { status: BillingDetail["status"] }) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-md border px-2 py-1 text-xs font-semibold ${getStatusClassName(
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

function MoneyRow({
  label,
  value,
  emphasize,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-4 ${
        emphasize ? "font-semibold text-slate-950" : "text-slate-700"
      }`}
    >
      <dt>{label}</dt>
      <dd className="tabular-nums">{formatMoney(value)}</dd>
    </div>
  );
}

function BillingErrorPage({ id, message }: { id: string; message: string }) {
  return (
    <main className="da-page">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="space-y-3">
            <Link
              className="inline-flex w-fit text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
              href="/billing"
            >
              Back to billing
            </Link>
            <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
              Billing record
            </h1>
          </div>
        </header>
        <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
          {message || `Billing record ${id} could not be loaded.`}
        </section>
      </div>
    </main>
  );
}

function SummaryPanel({ record }: { record: BillingDetail }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-lg font-semibold text-slate-950">
          Billing summary
        </h2>
      </div>
      <dl className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
        <DetailField label="Billing number" value={record.billingNumber} />
        <DetailField label="Status" value={<StatusBadge status={record.status} />} />
        <DetailField label="Currency" value={record.currency} />
        <DetailField
          label="Patient"
          value={
            <Link
              className="text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
              href={`/patients/${record.patient.patientId}`}
            >
              {formatPatientName(record)}
            </Link>
          }
        />
        <DetailField
          label="Source treatment"
          value={
            record.treatmentId && record.canReadTreatments ? (
              <Link
                className="text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href={`/treatments/${record.treatmentId}`}
              >
                View source treatment
              </Link>
            ) : record.treatmentId ? (
              "Restricted to clinic owners"
            ) : (
              "Not linked"
            )
          }
        />
        <DetailField
          label="Source appointment"
          value={
            record.appointmentId ? (
              <Link
                className="text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href={`/appointments/${record.appointmentId}`}
              >
                View source appointment
              </Link>
            ) : (
              "Not linked"
            )
          }
        />
        <DetailField label="Issued date" value={formatDate(record.issuedAt)} />
        <DetailField label="Paid date" value={formatDate(record.paidAt)} />
        <DetailField label="Last updated" value={formatDate(record.updatedAt)} />
      </dl>
    </section>
  );
}

function FinancialSummary({ record }: { record: BillingDetail }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-lg font-semibold text-slate-950">
          Financial summary
        </h2>
      </div>
      <dl className="grid gap-3 p-5 text-sm">
        <MoneyRow label="Subtotal" value={record.subtotalAmount} />
        <MoneyRow label="Discount" value={record.discountAmount} />
        <MoneyRow label="Tax" value={record.taxAmount} />
        <MoneyRow emphasize label="Total" value={record.totalAmount} />
        <MoneyRow label="Amount paid" value={record.amountPaid} />
        <MoneyRow emphasize label="Balance due" value={record.balanceDue} />
      </dl>
    </section>
  );
}

function LineItemsPanel({ record }: { record: BillingDetail }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-lg font-semibold text-slate-950">Line items</h2>
      </div>
      <div className="grid gap-3 p-4 md:hidden">
        {record.lineItems.map((lineItem) => (
          <article
            className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            key={lineItem.billingLineItemId}
          >
            <p className="text-sm font-semibold text-slate-950">
              {lineItem.description}
            </p>
            <dl className="mt-3 grid grid-cols-3 gap-3 text-sm text-slate-700">
              <div>
                <dt className="text-xs font-semibold uppercase text-slate-500">
                  Quantity
                </dt>
                <dd className="mt-1 tabular-nums">{lineItem.quantity}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-slate-500">
                  Unit price
                </dt>
                <dd className="mt-1 tabular-nums">
                  {formatMoney(lineItem.unitPrice)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-slate-500">
                  Line total
                </dt>
                <dd className="mt-1 tabular-nums">
                  {formatMoney(lineItem.lineTotal)}
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full text-left text-sm">
          <caption className="sr-only">Billing line items</caption>
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3 text-right">Quantity</th>
              <th className="px-4 py-3 text-right">Unit price</th>
              <th className="px-4 py-3 text-right">Line total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {record.lineItems.map((lineItem) => (
              <tr key={lineItem.billingLineItemId}>
                <td className="px-4 py-4 font-medium text-slate-950">
                  {lineItem.description}
                </td>
                <td className="px-4 py-4 text-right tabular-nums text-slate-700">
                  {lineItem.quantity}
                </td>
                <td className="px-4 py-4 text-right tabular-nums text-slate-700">
                  {formatMoney(lineItem.unitPrice)}
                </td>
                <td className="px-4 py-4 text-right font-medium tabular-nums text-slate-900">
                  {formatMoney(lineItem.lineTotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function NotesPanel({ record }: { record: BillingDetail }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-950">
        Operational billing note
      </h2>
      <p className="mt-3 whitespace-pre-line break-words text-sm leading-6 text-slate-700">
        {record.note || "No operational billing note on file."}
      </p>
    </section>
  );
}

function ActionPanel({ record }: { record: BillingDetail }) {
  if (!record.canWrite) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
        You can view this billing record. Billing actions require billing write access.
      </section>
    );
  }

  if (record.status === "PAID") {
    return (
      <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium leading-6 text-slate-700 shadow-sm">
        Paid records are closed in Phase 7 and cannot be edited, reopened, refunded, or corrected.
      </section>
    );
  }

  if (record.status === "VOID") {
    return (
      <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium leading-6 text-slate-700 shadow-sm">
        Void records are closed in Phase 7 and cannot be edited, reopened, refunded, or corrected.
      </section>
    );
  }

  if (record.status === "DRAFT") {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-semibold text-slate-950">
            Billing actions
          </h2>
        </div>
        <div className="space-y-4 p-5">
          <div className="flex flex-wrap gap-3">
            <Link
              className={secondaryButtonClassName}
              href={`/billing/${record.billingRecordId}/edit`}
            >
              Edit billing record
            </Link>
            <form action={issueBillingRecordAction}>
              <input
                name="billingRecordId"
                type="hidden"
                value={record.billingRecordId}
              />
              <button className={primaryButtonClassName} type="submit">
                Issue billing record
              </button>
            </form>
          </div>
          <form
            action={voidBillingRecordAction}
            className="rounded-xl border border-amber-200 bg-amber-50 p-3"
          >
            <input
              name="billingRecordId"
              type="hidden"
              value={record.billingRecordId}
            />
            <p className="text-sm font-medium leading-6 text-amber-900">
              Void billing record: Void this billing record? The record stays available for traceability and cannot be edited, paid, reopened, refunded, or deleted in Phase 7.
            </p>
            <button className={`${amberButtonClassName} mt-3`} type="submit">
              Void billing record
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-lg font-semibold text-slate-950">
          Billing actions
        </h2>
      </div>
      <div className="p-5">
        <Link
          className={primaryButtonClassName}
          href={`/billing/${record.billingRecordId}/payment`}
        >
          Update payment
        </Link>
      </div>
    </section>
  );
}

export default async function BillingDetailPage({
  params,
  searchParams,
}: BillingDetailPageProps) {
  const { id } = await params;
  const queryParams = searchParams ? await searchParams : {};
  const notice = readSuccessNotice(queryParams.status);
  const record = await getBillingRecordDetail(id).catch((error) => ({
    error:
      error instanceof Error
        ? error.message
        : "Billing record could not be loaded.",
  }));

  if ("error" in record) {
    return <BillingErrorPage id={id} message={record.error} />;
  }

  return (
    <main className="da-page">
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
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
                  {record.billingNumber}
                </h1>
                <StatusBadge status={record.status} />
              </div>
              <p className="text-sm leading-6 text-slate-600">
                For{" "}
                <Link
                  className="font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                  href={`/patients/${record.patient.patientId}`}
                >
                  {formatPatientName(record)}
                </Link>
                {record.treatmentId && record.canReadTreatments ? (
                  <>
                    {" "}
                    linked to{" "}
                    <Link
                      className="font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                      href={`/treatments/${record.treatmentId}`}
                    >
                      source treatment
                    </Link>
                  </>
                ) : record.treatmentId ? (
                  <> linked to restricted source treatment</>
                ) : null}
                {record.appointmentId ? (
                  <>
                    {" "}
                    with{" "}
                    <Link
                      className="font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                      href={`/appointments/${record.appointmentId}`}
                    >
                      source appointment
                    </Link>
                  </>
                ) : null}
              </p>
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

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-5">
            <SummaryPanel record={record} />
            <LineItemsPanel record={record} />
            <NotesPanel record={record} />
          </div>
          <div className="space-y-5">
            <FinancialSummary record={record} />
            <ActionPanel record={record} />
          </div>
        </div>
      </div>
    </main>
  );
}
