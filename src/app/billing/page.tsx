import Link from "next/link";

import {
  listBillingRecords,
  type BillingListItem,
} from "@/lib/billing/billing";

type BillingPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const statusOptions = [
  ["", "All statuses"],
  ["DRAFT", "Draft"],
  ["ISSUED", "Issued"],
  ["PARTIALLY_PAID", "Partially paid"],
  ["PAID", "Paid"],
  ["VOID", "Void"],
] as const;

const sourceTypeOptions = [
  ["", "All sources"],
  ["TREATMENT", "Treatments"],
  ["APPOINTMENT", "Appointments"],
] as const;

const balanceOptions = [
  ["", "All balances"],
  ["OPEN", "Open balances"],
  ["PAID", "Paid"],
  ["VOID", "Void"],
] as const;

const inputClassName =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

const secondaryButtonClassName =
  "inline-flex h-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200";

const primaryButtonClassName =
  "inline-flex h-11 items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200";

function formatPatientName(record: BillingListItem) {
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
    return "Not issued";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function sourceLabel(record: BillingListItem) {
  return record.sourceType === "TREATMENT" ? "Source treatment" : "Source appointment";
}

function getStatusClassName(status: BillingListItem["status"]) {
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

function StatusBadge({ status }: { status: BillingListItem["status"] }) {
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

function AccessDeniedPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader canWrite={false} />
        <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
          Billing access requires billing permissions.
        </section>
      </div>
    </main>
  );
}

function PageHeader({ canWrite }: { canWrite: boolean }) {
  return (
    <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-3">
          <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-700 ring-1 ring-emerald-200">
            Billing
          </span>
          <div className="space-y-2">
            <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
              Billing records
            </h1>
            <p className="max-w-3xl text-sm leading-6 text-slate-600">
              Track clinic billing records, payment state, and balances for authorized billing staff.
            </p>
          </div>
        </div>
        {canWrite ? (
          <Link className={primaryButtonClassName} href="/billing/new">
            Create billing record
          </Link>
        ) : null}
      </div>
    </header>
  );
}

function Filters({
  query,
  status,
  sourceType,
  balance,
}: {
  query: string;
  status: string;
  sourceType: string;
  balance: string;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
      <form className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,220px)_minmax(0,220px)_minmax(0,220px)_auto] xl:items-end">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase text-slate-500">
            Search
          </span>
          <input
            className={inputClassName}
            defaultValue={query}
            name="query"
            placeholder="Search billing number or patient"
            type="search"
          />
        </label>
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
            Source
          </span>
          <select
            className={inputClassName}
            defaultValue={sourceType}
            name="sourceType"
          >
            {sourceTypeOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase text-slate-500">
            Balance
          </span>
          <select className={inputClassName} defaultValue={balance} name="balance">
            {balanceOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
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

function BillingMobileCard({ record }: { record: BillingListItem }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-950">
            {record.billingNumber}
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            {formatPatientName(record)}
          </p>
        </div>
        <StatusBadge status={record.status} />
      </div>
      <dl className="mt-4 grid gap-3 text-sm text-slate-600">
        <div>
          <dt className="text-xs font-semibold uppercase text-slate-500">
            Source
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            {sourceLabel(record)}
          </dd>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-500">
              Total
            </dt>
            <dd className="mt-1 font-medium tabular-nums text-slate-900">
              {formatMoney(record.totalAmount)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-500">
              Amount paid
            </dt>
            <dd className="mt-1 font-medium tabular-nums text-slate-900">
              {formatMoney(record.amountPaid)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-500">
              Balance due
            </dt>
            <dd className="mt-1 font-medium tabular-nums text-slate-900">
              {formatMoney(record.balanceDue)}
            </dd>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-500">
              Issued
            </dt>
            <dd className="mt-1 font-medium text-slate-900">
              {formatDate(record.issuedAt)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-500">
              Updated
            </dt>
            <dd className="mt-1 font-medium text-slate-900">
              {formatDate(record.updatedAt)}
            </dd>
          </div>
        </div>
      </dl>
      <Link
        className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
        href={`/billing/${record.billingRecordId}`}
      >
        View billing record
      </Link>
    </article>
  );
}

function BillingRecordsTable({ records }: { records: BillingListItem[] }) {
  return (
    <>
      <div className="grid gap-3 p-4 md:hidden">
        {records.map((record) => (
          <BillingMobileCard key={record.billingRecordId} record={record} />
        ))}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full text-left text-sm">
          <caption className="sr-only">
            Clinic-scoped billing records
          </caption>
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Billing number</th>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-right">Amount paid</th>
              <th className="px-4 py-3 text-right">Balance due</th>
              <th className="px-4 py-3">Issued</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {records.map((record) => (
              <tr
                className="align-top transition-colors duration-200 hover:bg-slate-50"
                key={record.billingRecordId}
              >
                <td className="px-4 py-4 font-medium text-slate-950">
                  {record.billingNumber}
                </td>
                <td className="px-4 py-4 text-slate-700">
                  {formatPatientName(record)}
                </td>
                <td className="px-4 py-4 text-slate-700">
                  {sourceLabel(record)}
                </td>
                <td className="px-4 py-4">
                  <StatusBadge status={record.status} />
                </td>
                <td className="px-4 py-4 text-right font-medium tabular-nums text-slate-900">
                  {formatMoney(record.totalAmount)}
                </td>
                <td className="px-4 py-4 text-right tabular-nums text-slate-700">
                  {formatMoney(record.amountPaid)}
                </td>
                <td className="px-4 py-4 text-right tabular-nums text-slate-700">
                  {formatMoney(record.balanceDue)}
                </td>
                <td className="px-4 py-4 text-slate-700">
                  {formatDate(record.issuedAt)}
                </td>
                <td className="px-4 py-4 text-slate-700">
                  {formatDate(record.updatedAt)}
                </td>
                <td className="px-4 py-4">
                  <Link
                    className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                    href={`/billing/${record.billingRecordId}`}
                  >
                    View billing record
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

export default async function BillingPage({ searchParams }: BillingPageProps) {
  const queryParams = searchParams ? await searchParams : {};
  const data = await listBillingRecords(queryParams).catch(() => null);

  if (!data) {
    return <AccessDeniedPage />;
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader canWrite={data.canWrite} />
        <Filters
          balance={data.balance}
          query={data.query}
          sourceType={data.sourceType}
          status={data.status}
        />
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-1 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                Billing records
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Showing up to {data.resultLimit} matching records.
              </p>
            </div>
            <p className="text-sm font-medium text-slate-600">
              {data.billingRecords.length} shown
            </p>
          </div>
          {data.billingRecords.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm font-semibold text-slate-950">
                No billing records found
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                Create a billing record for a completed treatment or eligible past appointment, or adjust the filters to review existing records.
              </p>
              {data.canWrite ? (
                <Link
                  className={`${primaryButtonClassName} mt-5`}
                  href="/billing/new"
                >
                  Create billing record
                </Link>
              ) : null}
            </div>
          ) : (
            <BillingRecordsTable records={data.billingRecords} />
          )}
        </section>
      </div>
    </main>
  );
}
