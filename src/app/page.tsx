import Link from "next/link";

import {
  getDashboardOverview,
  type DashboardReadinessStatus,
} from "@/lib/dashboard/dashboard-overview";

const statusClassNames = {
  not_started: "border-slate-200 bg-slate-50 text-slate-700",
  foundation_ready: "border-cyan-200 bg-cyan-50 text-cyan-800",
  available: "border-emerald-200 bg-emerald-50 text-emerald-800",
} as const satisfies Record<DashboardReadinessStatus, string>;

const summaryAccentClassNames = [
  "border-l-emerald-500",
  "border-l-cyan-500",
  "border-l-slate-500",
  "border-l-teal-500",
] as const;

function formatToken(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatStatus(status: DashboardReadinessStatus) {
  return status
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default async function Home() {
  const overview = await getDashboardOverview();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-700 ring-1 ring-emerald-200">
                Clinic dashboard
              </span>
              <div className="space-y-2">
                <h1 className="text-2xl font-semibold text-slate-950 sm:text-3xl">
                  {overview.clinic.name}
                </h1>
                <p className="max-w-3xl text-sm leading-6 text-slate-600">
                  {overview.securityNotice}
                </p>
              </div>
            </div>

            <dl className="grid gap-3 text-sm text-slate-600 sm:grid-cols-3 lg:min-w-[34rem]">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <dt className="text-xs font-semibold uppercase text-slate-500">
                  Clinic Slug
                </dt>
                <dd className="mt-1 break-words font-medium text-slate-950">
                  {overview.clinic.slug}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <dt className="text-xs font-semibold uppercase text-slate-500">
                  Timezone
                </dt>
                <dd className="mt-1 break-words font-medium text-slate-950">
                  {overview.clinic.timezone}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <dt className="text-xs font-semibold uppercase text-slate-500">
                  Current Role
                </dt>
                <dd className="mt-1 break-words font-medium text-slate-950">
                  {formatToken(overview.actor.role)}
                </dd>
              </div>
            </dl>
          </div>
        </header>

        <section
          aria-label="Clinic summaries"
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
        >
          {overview.summaries.map((item, index) => (
            <article
              className={`rounded-xl border border-slate-200 border-l-4 bg-white p-4 shadow-sm ${
                summaryAccentClassNames[
                  index % summaryAccentClassNames.length
                ]
              }`}
              key={item.label}
            >
              <p className="text-xs font-semibold uppercase text-slate-500">
                {item.label}
              </p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">
                {item.value}
              </p>
              <p className="mt-2 text-sm leading-5 text-slate-600">
                {item.detail}
              </p>
            </article>
          ))}
        </section>

        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-lg font-semibold text-slate-950">
                Role Queue
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Priorities for the current membership and permission set.
              </p>
            </div>
            <div className="grid gap-3 p-4">
              {overview.roleQueue.map((item) => (
                <article
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                  key={item.id}
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-950">
                        {item.label}
                      </h3>
                      <p className="mt-1 text-sm leading-5 text-slate-600">
                        {item.detail}
                      </p>
                    </div>
                    <span
                      className={`inline-flex w-fit shrink-0 items-center rounded-md border px-2 py-1 text-xs font-semibold ${
                        statusClassNames[item.status]
                      }`}
                    >
                      {formatStatus(item.status)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-lg font-semibold text-slate-950">
                Quick Actions
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Working routes available to this membership.
              </p>
            </div>
            <div className="grid gap-3 p-4">
              {overview.quickActions.map((action) => (
                <Link
                  className="inline-flex min-h-11 items-center justify-between rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                  href={action.href}
                  key={action.href}
                >
                  <span>{action.label}</span>
                  <span aria-hidden="true" className="text-emerald-700">
                    -&gt;
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-semibold text-slate-950">
              Module Readiness
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Future modules are readiness text until their data models and
              workflows ship.
            </p>
          </div>
          <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
            {overview.moduleReadiness.map((item) => (
              <article
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                key={item.moduleKey}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-slate-950">
                    {item.label}
                  </h3>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md border px-2 py-1 text-xs font-semibold ${
                      statusClassNames[item.status]
                    }`}
                  >
                    {formatStatus(item.status)}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-5 text-slate-600">
                  {item.detail}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
