import { redirect } from "next/navigation";
import Link from "next/link";

import {
  getClinicSettingsPageData,
  updateClinicSettings,
  type SettingsPageData,
} from "./actions";
import { SettingsSubmitButton } from "./_components/settings-submit-button";

type SettingsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const businessDayLabels = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
] as const;

const inputClassName =
  "h-10 w-full rounded-md border border-[oklch(0.872_0.014_210)] bg-[oklch(0.998_0.004_180)] px-3 text-sm text-[oklch(0.215_0.018_235)] shadow-xs outline-none transition-colors duration-150 placeholder:text-[oklch(0.482_0.026_230)] focus:border-[oklch(0.505_0.112_170)] focus-visible:ring-2 focus-visible:ring-[oklch(0.695_0.116_175/0.32)] disabled:cursor-not-allowed disabled:opacity-60";

const selectClassName = `${inputClassName} cursor-pointer`;

const textareaClassName =
  "min-h-24 w-full rounded-md border border-[oklch(0.872_0.014_210)] bg-[oklch(0.998_0.004_180)] px-3 py-2 text-sm leading-6 text-[oklch(0.215_0.018_235)] shadow-xs outline-none transition-colors duration-150 placeholder:text-[oklch(0.482_0.026_230)] focus:border-[oklch(0.505_0.112_170)] focus-visible:ring-2 focus-visible:ring-[oklch(0.695_0.116_175/0.32)] disabled:cursor-not-allowed disabled:opacity-60";

const labelClassName =
  "text-sm font-medium text-[oklch(0.356_0.026_230)]";

const metadataLabelClassName =
  "text-xs font-medium uppercase tracking-[0.08em] text-[oklch(0.482_0.026_230)]";

type NoticeTone = "success" | "warning" | "danger";

function readStatus(
  value: string | string[] | undefined,
): "updated" | "invalid" | "error" | null {
  const status = Array.isArray(value) ? value[0] : value;

  if (status === "updated" || status === "invalid" || status === "error") {
    return status;
  }

  return null;
}

function readCount(value: string | string[] | undefined) {
  const countValue = Array.isArray(value) ? value[0] : value;
  const parsedCount = Number(countValue);

  if (!Number.isInteger(parsedCount) || parsedCount <= 0) {
    return null;
  }

  return parsedCount;
}

function getNotice(
  status: ReturnType<typeof readStatus>,
  invalidCount: number | null,
): { tone: NoticeTone; title: string; description: string } | null {
  if (status === "updated") {
    return {
      tone: "success",
      title: "Clinic settings saved",
      description:
        "Changes were validated, scoped to this clinic, and recorded for audit review when fields changed.",
    };
  }

  if (status === "invalid") {
    return {
      tone: "warning",
      title: "Review the submitted values",
      description: invalidCount
        ? `${invalidCount} field groups need correction before these settings can be saved.`
        : "One or more field groups need correction before these settings can be saved.",
    };
  }

  if (status === "error") {
    return {
      tone: "danger",
      title: "Settings were not saved",
      description:
        "The request could not be completed safely. Review the settings and try again.",
    };
  }

  return null;
}

function getNoticeClassName(tone: NoticeTone) {
  if (tone === "success") {
    return "border-[oklch(0.82_0.052_150)] bg-[oklch(0.936_0.044_150)] text-[oklch(0.31_0.075_150)]";
  }

  if (tone === "warning") {
    return "border-[oklch(0.84_0.078_78)] bg-[oklch(0.948_0.052_78)] text-[oklch(0.38_0.072_75)]";
  }

  return "border-[oklch(0.82_0.065_25)] bg-[oklch(0.944_0.046_25)] text-[oklch(0.37_0.11_25)]";
}

function getOpenDayCount(data: SettingsPageData) {
  return businessDayLabels.filter(
    ({ key }) => data.settings.businessHours[key].isOpen,
  ).length;
}

function getDefaultSlotLabel(data: SettingsPageData) {
  const defaults = data.settings.appointmentSlotDefaults;
  const total =
    defaults.durationMinutes +
    defaults.bufferBeforeMinutes +
    defaults.bufferAfterMinutes;

  return `${defaults.durationMinutes} min visit, ${total} min reserved`;
}

function TextField({
  defaultValue,
  inputMode,
  label,
  max,
  min,
  name,
  required = false,
  type = "text",
}: {
  defaultValue: string | number;
  inputMode?: "numeric" | "tel";
  label: string;
  max?: number;
  min?: number;
  name: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <label className="grid gap-1.5">
      <span className={labelClassName}>{label}</span>
      <input
        className={inputClassName}
        defaultValue={defaultValue}
        inputMode={inputMode}
        max={max}
        min={min}
        name={name}
        required={required}
        type={type}
      />
    </label>
  );
}

function SettingsPanel({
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
        <div className="mt-1 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold leading-7 text-[oklch(0.215_0.018_235)]">
              {title}
            </h2>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-[oklch(0.482_0.026_230)]">
              {description}
            </p>
          </div>
        </div>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function SummaryItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0 border-t border-[oklch(0.872_0.014_210)] pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
      <dt className={metadataLabelClassName}>{label}</dt>
      <dd className="mt-1 truncate text-sm font-medium text-[oklch(0.215_0.018_235)]">
        {value}
      </dd>
    </div>
  );
}

export default async function SettingsPage({
  searchParams,
}: SettingsPageProps) {
  const query: Record<string, string | string[] | undefined> = searchParams
    ? await searchParams
    : {};
  const data = await getClinicSettingsPageData();

  const status = readStatus(query.status);
  const invalidCount = readCount(query.invalidCount);
  const notice = getNotice(status, invalidCount);

  async function submitSettings(payload: FormData) {
    "use server";

    const result = await updateClinicSettings(payload);

    if (result.status === "success") {
      redirect("/settings?status=updated");
    }

    if (result.status === "validation-error") {
      const invalidGroupCount = Object.keys(result.fieldErrors ?? {}).length;
      redirect(`/settings?status=invalid&invalidCount=${invalidGroupCount}`);
    }

    redirect("/settings?status=error");
  }

  return (
    <main className="min-h-screen bg-[oklch(0.985_0.006_180)] text-[oklch(0.215_0.018_235)]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8">
        <header className="rounded-lg border border-[oklch(0.872_0.014_210)] bg-[oklch(0.998_0.004_180)] shadow-sm">
          <div className="grid gap-4 px-5 py-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-md border border-[oklch(0.82_0.052_150)] bg-[oklch(0.936_0.044_150)] px-2.5 py-1 text-xs font-semibold text-[oklch(0.31_0.075_150)]">
                  Owner controls
                </span>
                <span className="inline-flex items-center rounded-md border border-[oklch(0.872_0.014_210)] bg-[oklch(0.962_0.009_190)] px-2.5 py-1 text-xs font-medium text-[oklch(0.356_0.026_230)]">
                  Tenant scoped: {data.access.clinicSlug}
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-semibold leading-8 text-[oklch(0.215_0.018_235)]">
                Clinic settings
              </h1>
              <p className="mt-1 max-w-3xl text-sm leading-6 text-[oklch(0.482_0.026_230)]">
                Maintain clinic identity, business rules, scheduling defaults,
                and billing preferences for {data.settings.displayName}.
              </p>
            </div>

            <Link
              className="inline-flex h-10 w-fit items-center justify-center rounded-md border border-[oklch(0.872_0.014_210)] bg-[oklch(0.998_0.004_180)] px-3 text-sm font-semibold text-[oklch(0.356_0.026_230)] shadow-xs transition-colors duration-150 hover:border-[oklch(0.505_0.112_170)] hover:text-[oklch(0.365_0.088_170)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[oklch(0.695_0.116_175/0.32)]"
              href="/settings/staff"
            >
              Manage staff roles
            </Link>
          </div>

          <dl className="grid gap-0 border-t border-[oklch(0.872_0.014_210)] px-5 py-4 sm:grid-cols-4">
            <SummaryItem label="Clinic slug" value={data.access.clinicSlug} />
            <SummaryItem label="Locale" value={data.settings.locale} />
            <SummaryItem
              label="Business days"
              value={`${getOpenDayCount(data)} open`}
            />
            <SummaryItem
              label="Default slot"
              value={getDefaultSlotLabel(data)}
            />
          </dl>
        </header>

        {notice ? (
          <section
            aria-live={status === "updated" ? "polite" : "assertive"}
            className={`rounded-lg border px-4 py-3 ${getNoticeClassName(
              notice.tone,
            )}`}
            role={status === "updated" ? "status" : "alert"}
          >
            <p className="text-sm font-semibold">{notice.title}</p>
            <p className="mt-1 text-sm leading-6">{notice.description}</p>
          </section>
        ) : null}

        <form action={submitSettings} className="grid gap-5">
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
            <div className="grid gap-5">
              <SettingsPanel
                description="These fields define the tenant identity staff see across operational workflows."
                eyebrow="Identity"
                title="Clinic identity and contact"
              >
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <TextField
                    defaultValue={data.clinic.name}
                    label="Legal name"
                    name="name"
                    required
                  />
                  <TextField
                    defaultValue={data.settings.displayName}
                    label="Display name"
                    name="displayName"
                    required
                  />
                  <TextField
                    defaultValue={data.settings.timezone}
                    label="Timezone"
                    name="timezone"
                    required
                  />
                  <TextField
                    defaultValue={data.clinic.contactEmail}
                    label="Contact email"
                    name="contactEmail"
                    required
                    type="email"
                  />
                  <TextField
                    defaultValue={data.clinic.contactPhone}
                    inputMode="tel"
                    label="Contact phone"
                    name="contactPhone"
                    required
                  />
                  <TextField
                    defaultValue={data.clinic.country}
                    label="Country"
                    name="country"
                    required
                  />
                  <div className="md:col-span-2">
                    <TextField
                      defaultValue={data.clinic.addressLine1}
                      label="Address line 1"
                      name="addressLine1"
                      required
                    />
                  </div>
                  <TextField
                    defaultValue={data.clinic.addressLine2}
                    label="Address line 2"
                    name="addressLine2"
                  />
                  <TextField
                    defaultValue={data.clinic.city}
                    label="City"
                    name="city"
                    required
                  />
                  <TextField
                    defaultValue={data.clinic.stateOrRegion}
                    label="State or region"
                    name="stateOrRegion"
                    required
                  />
                  <TextField
                    defaultValue={data.clinic.postalCode}
                    label="Postal code"
                    name="postalCode"
                    required
                  />
                </div>
              </SettingsPanel>

              <SettingsPanel
                description="Scheduling modules use these hours to keep appointment availability predictable."
                eyebrow="Business rules"
                title="Business hours"
              >
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <caption className="sr-only">
                      Clinic business hours by weekday
                    </caption>
                    <thead className="border-b border-[oklch(0.872_0.014_210)] text-xs font-semibold uppercase tracking-[0.08em] text-[oklch(0.482_0.026_230)]">
                      <tr>
                        <th className="py-2 pr-3">Day</th>
                        <th className="px-3 py-2">Status</th>
                        <th className="px-3 py-2">Open</th>
                        <th className="py-2 pl-3">Close</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[oklch(0.872_0.014_210)]">
                      {businessDayLabels.map(({ key, label }) => {
                        const day = data.settings.businessHours[key];

                        return (
                          <tr key={key}>
                            <th className="whitespace-nowrap py-3 pr-3 text-sm font-medium text-[oklch(0.215_0.018_235)]">
                              {label}
                            </th>
                            <td className="px-3 py-3">
                              <select
                                className={selectClassName}
                                defaultValue={day.isOpen ? "true" : "false"}
                                name={`businessHours.${key}.isOpen`}
                              >
                                <option value="true">Open</option>
                                <option value="false">Closed</option>
                              </select>
                            </td>
                            <td className="px-3 py-3">
                              <input
                                className={inputClassName}
                                defaultValue={day.openTime ?? ""}
                                name={`businessHours.${key}.openTime`}
                                type="time"
                              />
                            </td>
                            <td className="py-3 pl-3">
                              <input
                                className={inputClassName}
                                defaultValue={day.closeTime ?? ""}
                                name={`businessHours.${key}.closeTime`}
                                type="time"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </SettingsPanel>

              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,0.8fr)]">
                <SettingsPanel
                  description="These defaults shape appointment creation without hiding the actual reserved time."
                  eyebrow="Scheduling"
                  title="Appointment defaults"
                >
                  <div className="grid gap-4 sm:grid-cols-3">
                    <TextField
                      defaultValue={
                        data.settings.appointmentSlotDefaults.durationMinutes
                      }
                      inputMode="numeric"
                      label="Duration minutes"
                      max={180}
                      min={5}
                      name="appointmentSlotDefaults.durationMinutes"
                      required
                      type="number"
                    />
                    <TextField
                      defaultValue={
                        data.settings.appointmentSlotDefaults
                          .bufferBeforeMinutes
                      }
                      inputMode="numeric"
                      label="Buffer before"
                      max={60}
                      min={0}
                      name="appointmentSlotDefaults.bufferBeforeMinutes"
                      required
                      type="number"
                    />
                    <TextField
                      defaultValue={
                        data.settings.appointmentSlotDefaults.bufferAfterMinutes
                      }
                      inputMode="numeric"
                      label="Buffer after"
                      max={60}
                      min={0}
                      name="appointmentSlotDefaults.bufferAfterMinutes"
                      required
                      type="number"
                    />
                  </div>
                </SettingsPanel>

                <SettingsPanel
                  description="Billing defaults are stored at the clinic boundary and applied to future billing records."
                  eyebrow="Billing"
                  title="Invoice preferences"
                >
                  <div className="grid gap-4">
                    <TextField
                      defaultValue={
                        data.settings.billingPreferences.invoicePrefix
                      }
                      label="Invoice prefix"
                      name="billingPreferences.invoicePrefix"
                      required
                    />
                    <TextField
                      defaultValue={
                        data.settings.billingPreferences.paymentTermDays
                      }
                      inputMode="numeric"
                      label="Payment term days"
                      max={90}
                      min={0}
                      name="billingPreferences.paymentTermDays"
                      required
                      type="number"
                    />
                    <label className="grid gap-1.5">
                      <span className={labelClassName}>Notes template</span>
                      <textarea
                        className={textareaClassName}
                        defaultValue={
                          data.settings.billingPreferences.notesTemplate ?? ""
                        }
                        name="billingPreferences.notesTemplate"
                      />
                    </label>
                  </div>
                </SettingsPanel>
              </div>
            </div>

            <aside className="grid gap-4 xl:sticky xl:top-5">
              <section className="rounded-lg border border-[oklch(0.872_0.014_210)] bg-[oklch(0.998_0.004_180)] p-4 shadow-sm">
                <p className={metadataLabelClassName}>Access</p>
                <h2 className="mt-1 text-base font-semibold text-[oklch(0.215_0.018_235)]">
                  RBAC enforced
                </h2>
                <p className="mt-2 text-sm leading-6 text-[oklch(0.482_0.026_230)]">
                  Only clinic owners can open and save this screen. The server
                  action verifies ownership again before any write.
                </p>
                <dl className="mt-4 grid gap-3 text-sm">
                  <div>
                    <dt className={metadataLabelClassName}>Membership</dt>
                    <dd className="mt-1 break-all font-medium text-[oklch(0.215_0.018_235)]">
                      {data.access.membershipId}
                    </dd>
                  </div>
                  <div>
                    <dt className={metadataLabelClassName}>Tenant</dt>
                    <dd className="mt-1 font-medium text-[oklch(0.215_0.018_235)]">
                      {data.access.clinicSlug}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-lg border border-[oklch(0.872_0.014_210)] bg-[oklch(0.998_0.004_180)] p-4 shadow-sm">
                <p className={metadataLabelClassName}>Audit behavior</p>
                <h2 className="mt-1 text-base font-semibold text-[oklch(0.215_0.018_235)]">
                  Change-aware saves
                </h2>
                <p className="mt-2 text-sm leading-6 text-[oklch(0.482_0.026_230)]">
                  When saved values differ from the current record, the audit
                  log stores changed field names without sensitive note content.
                </p>
              </section>

              <section className="rounded-lg border border-[oklch(0.872_0.014_210)] bg-[oklch(0.962_0.009_190)] p-4">
                <p className={metadataLabelClassName}>Save policy</p>
                <p className="mt-2 text-sm leading-6 text-[oklch(0.356_0.026_230)]">
                  Review clinic identity and schedule defaults before saving.
                  Downstream appointment and billing workflows rely on these
                  values.
                </p>
                <SettingsSubmitButton />
              </section>
            </aside>
          </div>
        </form>
      </div>
    </main>
  );
}
