import Link from "next/link";

import {
  getDashboardOverview,
  type DashboardReadinessStatus,
} from "@/lib/dashboard/dashboard-overview";

const statusClassNames = {
  setup_needed:
    "border-[oklch(0.872_0.014_210)] bg-[oklch(0.962_0.009_190)] text-[oklch(0.356_0.026_230)]",
  foundation_ready:
    "border-[oklch(0.84_0.078_78)] bg-[oklch(0.948_0.052_78)] text-[oklch(0.38_0.072_75)]",
  available:
    "border-[oklch(0.82_0.052_150)] bg-[oklch(0.936_0.044_150)] text-[oklch(0.31_0.075_150)]",
} as const satisfies Record<DashboardReadinessStatus, string>;

const statusDotClassNames = {
  setup_needed: "bg-[oklch(0.482_0.026_230)]",
  foundation_ready: "bg-[oklch(0.642_0.126_75)]",
  available: "bg-[oklch(0.528_0.118_150)]",
} as const satisfies Record<DashboardReadinessStatus, string>;

const metadataLabelClassName =
  "text-xs font-medium uppercase tracking-[0.08em] text-[oklch(0.482_0.026_230)]";

const wrapTokenClassName = "break-words [overflow-wrap:anywhere]";

const secondaryLinkClassName =
  "inline-flex min-h-10 items-center justify-center rounded-md border border-[oklch(0.872_0.014_210)] bg-[oklch(0.998_0.004_180)] px-3 py-2 text-sm font-semibold text-[oklch(0.356_0.026_230)] shadow-xs transition-colors duration-150 hover:border-[oklch(0.505_0.112_170)] hover:text-[oklch(0.365_0.088_170)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[oklch(0.695_0.116_175/0.32)]";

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

function formatCapability(value: string | null) {
  if (!value) {
    return "Capability: none";
  }

  return `Capability: ${value}`;
}

function StatusBadge({ status }: { status: DashboardReadinessStatus }) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-md border px-2 py-1 text-xs font-semibold ${statusClassNames[status]}`}
    >
      {formatStatus(status)}
    </span>
  );
}

function SectionPanel({
  children,
  description,
  eyebrow,
  title,
}: {
  children: React.ReactNode;
  description: string;
  eyebrow: string;
  title: string;
}) {
  return (
    <section className="rounded-lg border border-[oklch(0.872_0.014_210)] bg-[oklch(0.998_0.004_180)] shadow-sm">
      <div className="border-b border-[oklch(0.872_0.014_210)] px-5 py-4">
        <p className={metadataLabelClassName}>{eyebrow}</p>
        <h2 className="mt-1 text-lg font-semibold leading-7 text-[oklch(0.215_0.018_235)]">
          {title}
        </h2>
        <p
          className={`mt-1 max-w-3xl text-sm leading-6 text-[oklch(0.482_0.026_230)] ${wrapTokenClassName}`}
        >
          {description}
        </p>
      </div>
      {children}
    </section>
  );
}

function HeaderSummaryItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0 border-t border-[oklch(0.872_0.014_210)] pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
      <dt className={metadataLabelClassName}>{label}</dt>
      <dd
        className={`mt-1 text-sm font-medium text-[oklch(0.215_0.018_235)] ${wrapTokenClassName}`}
      >
        {value}
      </dd>
    </div>
  );
}

export default async function Home() {
  const overview = await getDashboardOverview();

  return (
    <main className="min-h-screen bg-[oklch(0.985_0.006_180)] text-[oklch(0.215_0.018_235)]">
      <div className="mx-auto flex w-[calc(100%-2rem)] max-w-7xl flex-col gap-5 py-5 sm:w-[calc(100%-3rem)] lg:w-[calc(100%-4rem)]">
        <header className="rounded-lg border border-[oklch(0.872_0.014_210)] bg-[oklch(0.998_0.004_180)] shadow-sm">
          <div className="grid gap-4 px-5 py-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-md border border-[oklch(0.82_0.052_150)] bg-[oklch(0.936_0.044_150)] px-2.5 py-1 text-xs font-semibold text-[oklch(0.31_0.075_150)]">
                  Clinic dashboard
                </span>
                <span
                  className={`inline-flex max-w-full items-center rounded-md border border-[oklch(0.872_0.014_210)] bg-[oklch(0.962_0.009_190)] px-2.5 py-1 text-xs font-medium text-[oklch(0.356_0.026_230)] ${wrapTokenClassName}`}
                >
                  Tenant scoped: {overview.clinic.slug}
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-semibold leading-8 text-[oklch(0.215_0.018_235)]">
                {overview.clinic.name}
              </h1>
              <p
                className={`mt-1 max-w-[18rem] text-sm leading-6 text-[oklch(0.482_0.026_230)] sm:max-w-3xl ${wrapTokenClassName}`}
              >
                {overview.securityNotice} Counts and routes reflect the current
                role only.
              </p>
            </div>

            {overview.quickActions[0] ? (
              <Link
                className={secondaryLinkClassName}
                href={overview.quickActions[0].href}
              >
                {overview.quickActions[0].label}
              </Link>
            ) : null}
          </div>

          <dl className="grid gap-0 border-t border-[oklch(0.872_0.014_210)] px-5 py-4 sm:grid-cols-4">
            <HeaderSummaryItem label="Clinic slug" value={overview.clinic.slug} />
            <HeaderSummaryItem label="Timezone" value={overview.clinic.timezone} />
            <HeaderSummaryItem
              label="Current role"
              value={formatToken(overview.actor.role)}
            />
            <HeaderSummaryItem
              label="Available actions"
              value={`${overview.quickActions.length}`}
            />
          </dl>
        </header>

        <section
          aria-label="Clinic summaries"
          className="rounded-lg border border-[oklch(0.872_0.014_210)] bg-[oklch(0.998_0.004_180)] shadow-sm"
        >
          <div className="border-b border-[oklch(0.872_0.014_210)] px-5 py-4">
            <p className={metadataLabelClassName}>Overview</p>
            <h2 className="mt-1 text-lg font-semibold leading-7 text-[oklch(0.215_0.018_235)]">
              Clinic operating snapshot
            </h2>
          </div>
          <dl className="grid divide-y divide-[oklch(0.872_0.014_210)] md:grid-cols-2 md:divide-x md:divide-y-0 xl:grid-cols-3">
            {overview.summaries.map((item) => (
              <div className="min-w-0 px-5 py-4" key={item.label}>
                <dt className={metadataLabelClassName}>{item.label}</dt>
                <dd className="mt-2 text-2xl font-semibold leading-8 text-[oklch(0.215_0.018_235)]">
                  {item.value}
                </dd>
                <p
                  className={`mt-1 text-sm leading-6 text-[oklch(0.482_0.026_230)] ${wrapTokenClassName}`}
                >
                  {item.detail}
                </p>
              </div>
            ))}
          </dl>
        </section>

        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <SectionPanel
            description="Priorities shown for the active membership and permission set."
            eyebrow="Role queue"
            title="Next operational checks"
          >
            <div className="divide-y divide-[oklch(0.872_0.014_210)]">
              {overview.roleQueue.map((item) => (
                <article
                  className="grid gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start"
                  key={item.id}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${statusDotClassNames[item.status]}`}
                      />
                      <h3 className="font-semibold text-[oklch(0.215_0.018_235)]">
                        {item.label}
                      </h3>
                    </div>
                    <p
                      className={`mt-1 text-sm leading-6 text-[oklch(0.482_0.026_230)] ${wrapTokenClassName}`}
                    >
                      {item.detail}
                    </p>
                    <p
                      className={`mt-2 text-xs font-medium text-[oklch(0.356_0.026_230)] ${wrapTokenClassName}`}
                    >
                      {formatCapability(item.capability)}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </article>
              ))}
            </div>
          </SectionPanel>

          <SectionPanel
            description="Routes visible to this role in the current clinic workspace."
            eyebrow="Access"
            title="Allowed actions"
          >
            <div className="grid gap-3 p-4">
              {overview.quickActions.map((action) => (
                <Link
                  className="grid min-h-14 rounded-md border border-[oklch(0.872_0.014_210)] bg-[oklch(0.998_0.004_180)] px-4 py-3 text-sm transition-colors duration-150 hover:border-[oklch(0.505_0.112_170)] hover:bg-[oklch(0.962_0.009_190)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[oklch(0.695_0.116_175/0.32)]"
                  href={action.href}
                  key={action.href}
                >
                  <span className="font-semibold text-[oklch(0.215_0.018_235)]">
                    {action.label}
                  </span>
                  <span
                    className={`mt-1 text-xs font-medium text-[oklch(0.482_0.026_230)] ${wrapTokenClassName}`}
                  >
                    {formatCapability(action.capability)}
                  </span>
                </Link>
              ))}
            </div>
          </SectionPanel>
        </div>

        <SectionPanel
          description="Module availability is filtered by role and clinic membership."
          eyebrow="Modules"
          title="Operational readiness"
        >
          <div className="grid gap-3 p-4 md:hidden">
            {overview.moduleReadiness.map((item) => (
              <article
                className="rounded-md border border-[oklch(0.872_0.014_210)] bg-[oklch(0.962_0.009_190)] p-4"
                key={item.moduleKey}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-[oklch(0.215_0.018_235)]">
                    {item.label}
                  </h3>
                  <StatusBadge status={item.status} />
                </div>
                <p
                  className={`mt-3 text-sm leading-6 text-[oklch(0.482_0.026_230)] ${wrapTokenClassName}`}
                >
                  {item.detail}
                </p>
                <p
                  className={`mt-2 text-xs font-medium text-[oklch(0.356_0.026_230)] ${wrapTokenClassName}`}
                >
                  {formatCapability(item.capability)}
                </p>
              </article>
            ))}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="min-w-full text-left text-sm">
              <caption className="sr-only">
                Clinic module readiness filtered by the current role
              </caption>
              <thead className="border-b border-[oklch(0.872_0.014_210)] text-xs font-semibold uppercase tracking-[0.08em] text-[oklch(0.482_0.026_230)]">
                <tr>
                  <th className="px-5 py-3">Module</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Capability</th>
                  <th className="px-5 py-3">Readiness note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[oklch(0.872_0.014_210)]">
                {overview.moduleReadiness.map((item) => (
                  <tr
                    className="align-top transition-colors duration-150 hover:bg-[oklch(0.962_0.009_190)]"
                    key={item.moduleKey}
                  >
                    <td className="px-5 py-4 font-medium text-[oklch(0.215_0.018_235)]">
                      {item.label}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={item.status} />
                    </td>
                    <td
                      className={`px-5 py-4 text-[oklch(0.356_0.026_230)] ${wrapTokenClassName}`}
                    >
                      {formatCapability(item.capability)}
                    </td>
                    <td
                      className={`max-w-xl px-5 py-4 leading-6 text-[oklch(0.482_0.026_230)] ${wrapTokenClassName}`}
                    >
                      {item.detail}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionPanel>
      </div>
    </main>
  );
}
