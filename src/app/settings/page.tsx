import { redirect } from "next/navigation";
import Link from "next/link";

import {
  getClinicSettingsPageData,
  updateClinicSettings,
} from "./actions";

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
) {
  if (status === "updated") {
    return {
      tone: "border-emerald-200 bg-emerald-50 text-emerald-700",
      title: "Clinic Settings saved",
      description:
        "Your clinic profile, operating defaults, and billing preferences were updated.",
    };
  }

  if (status === "invalid") {
    return {
      tone: "border-amber-200 bg-amber-50 text-amber-800",
      title: "Review the submitted values",
      description: invalidCount
        ? `${invalidCount} field groups did not pass the server-side validation rules.`
        : "One or more settings did not pass the server-side validation rules.",
    };
  }

  if (status === "error") {
    return {
      tone: "border-rose-200 bg-rose-50 text-rose-700",
      title: "Update not completed",
      description:
        "The request could not be saved safely. Please try again from this page.",
    };
  }

  return null;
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
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(8,145,178,0.08),_transparent_34%),linear-gradient(180deg,_#f8fbfa_0%,_#eef7f3_100%)]">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-sm backdrop-blur">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700 ring-1 ring-emerald-200">
                Owner-only workspace
              </span>
              <div className="space-y-2">
                <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
                  Clinic Settings
                </h1>
                <p className="max-w-3xl text-sm leading-6 text-slate-600">
                  Manage the clinic profile, operating hours, scheduling
                  defaults, and invoice preferences for{" "}
                  <span className="font-semibold text-slate-900">
                    {data.settings.displayName}
                  </span>
                  .
                </p>
              </div>
            </div>
            <dl className="grid gap-3 text-sm text-slate-600 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <dt className="text-xs uppercase tracking-[0.16em] text-slate-500">
                  Clinic Slug
                </dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {data.access.clinicSlug}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <dt className="text-xs uppercase tracking-[0.16em] text-slate-500">
                  Locale
                </dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {data.settings.locale}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <dt className="text-xs uppercase tracking-[0.16em] text-slate-500">
                  Timezone
                </dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {data.settings.timezone}
                </dd>
              </div>
            </dl>
          </div>
        </header>

        {notice ? (
          <section
            aria-live={status === "updated" ? "polite" : "assertive"}
            className={`rounded-xl border px-4 py-3 ${notice.tone}`}
            role={status === "updated" ? "status" : "alert"}
          >
            <p className="text-sm font-semibold">{notice.title}</p>
            <p className="mt-1 text-sm">{notice.description}</p>
          </section>
        ) : null}

        <section className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm shadow-sm sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-slate-900">Staff Roles</p>
            <p className="mt-1 text-slate-600">
              Review owner-only staff membership roles and lifecycle controls.
            </p>
          </div>
          <Link
            className="inline-flex w-fit cursor-pointer items-center rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
            href="/settings/staff"
          >
            Manage Staff Roles
          </Link>
        </section>

        <form action={submitSettings} className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-semibold text-slate-900">
                Clinic Profile
              </h2>
              <p className="text-sm text-slate-600">
                Keep the tenant identity and day-to-day contact details current.
              </p>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Legal Name</span>
                <input
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  defaultValue={data.clinic.name}
                  name="name"
                  required
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">
                  Display Name
                </span>
                <input
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  defaultValue={data.settings.displayName}
                  name="displayName"
                  required
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Timezone</span>
                <input
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  defaultValue={data.settings.timezone}
                  name="timezone"
                  required
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">
                  Contact Email
                </span>
                <input
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  defaultValue={data.clinic.contactEmail}
                  name="contactEmail"
                  required
                  type="email"
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">
                  Contact Phone
                </span>
                <input
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  defaultValue={data.clinic.contactPhone}
                  name="contactPhone"
                  required
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Country</span>
                <input
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  defaultValue={data.clinic.country}
                  name="country"
                  required
                />
              </label>
              <label className="space-y-2 md:col-span-2 xl:col-span-2">
                <span className="text-sm font-medium text-slate-700">
                  Address Line 1
                </span>
                <input
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  defaultValue={data.clinic.addressLine1}
                  name="addressLine1"
                  required
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">
                  Address Line 2
                </span>
                <input
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  defaultValue={data.clinic.addressLine2}
                  name="addressLine2"
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">City</span>
                <input
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  defaultValue={data.clinic.city}
                  name="city"
                  required
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">
                  State or Region
                </span>
                <input
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  defaultValue={data.clinic.stateOrRegion}
                  name="stateOrRegion"
                  required
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">
                  Postal Code
                </span>
                <input
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  defaultValue={data.clinic.postalCode}
                  name="postalCode"
                  required
                />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-semibold text-slate-900">
                Business Hours
              </h2>
              <p className="text-sm text-slate-600">
                Define the current business hours used by downstream scheduling
                workflows.
              </p>
            </div>
            <div className="mt-6 overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-y-3">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-[0.16em] text-slate-500">
                    <th className="pb-1 pr-4">Day</th>
                    <th className="pb-1 pr-4">Status</th>
                    <th className="pb-1 pr-4">Open</th>
                    <th className="pb-1">Close</th>
                  </tr>
                </thead>
                <tbody>
                  {businessDayLabels.map(({ key, label }) => {
                    const day = data.settings.businessHours[key];

                    return (
                      <tr key={key} className="text-sm text-slate-700">
                        <th className="rounded-l-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left font-medium text-slate-900">
                          {label}
                        </th>
                        <td className="border-y border-slate-200 bg-white px-4 py-3">
                          <select
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                            defaultValue={day.isOpen ? "true" : "false"}
                            name={`businessHours.${key}.isOpen`}
                          >
                            <option value="true">Open</option>
                            <option value="false">Closed</option>
                          </select>
                        </td>
                        <td className="border-y border-slate-200 bg-white px-4 py-3">
                          <input
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                            defaultValue={day.openTime ?? ""}
                            name={`businessHours.${key}.openTime`}
                            type="time"
                          />
                        </td>
                        <td className="rounded-r-2xl border border-slate-200 bg-white px-4 py-3">
                          <input
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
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
          </section>

          <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-1">
                <h2 className="text-lg font-semibold text-slate-900">
                  Appointment Defaults
                </h2>
                <p className="text-sm text-slate-600">
                  Keep the standard slot duration and buffers predictable for
                  front-desk scheduling.
                </p>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">
                    Duration Minutes
                  </span>
                  <input
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    defaultValue={
                      data.settings.appointmentSlotDefaults.durationMinutes
                    }
                    min={5}
                    name="appointmentSlotDefaults.durationMinutes"
                    required
                    type="number"
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">
                    Buffer Before
                  </span>
                  <input
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    defaultValue={
                      data.settings.appointmentSlotDefaults.bufferBeforeMinutes
                    }
                    min={0}
                    name="appointmentSlotDefaults.bufferBeforeMinutes"
                    required
                    type="number"
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">
                    Buffer After
                  </span>
                  <input
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    defaultValue={
                      data.settings.appointmentSlotDefaults.bufferAfterMinutes
                    }
                    min={0}
                    name="appointmentSlotDefaults.bufferAfterMinutes"
                    required
                    type="number"
                  />
                </label>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-1">
                <h2 className="text-lg font-semibold text-slate-900">Billing</h2>
                <p className="text-sm text-slate-600">
                  Set the default invoice prefix, payment terms, and note
                  template for the clinic.
                </p>
              </div>
              <div className="mt-6 grid gap-4">
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">
                    Invoice Prefix
                  </span>
                  <input
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm uppercase text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    defaultValue={data.settings.billingPreferences.invoicePrefix}
                    name="billingPreferences.invoicePrefix"
                    required
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">
                    Payment Term Days
                  </span>
                  <input
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    defaultValue={data.settings.billingPreferences.paymentTermDays}
                    min={0}
                    name="billingPreferences.paymentTermDays"
                    required
                    type="number"
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">
                    Notes Template
                  </span>
                  <textarea
                    className="min-h-32 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    defaultValue={data.settings.billingPreferences.notesTemplate ?? ""}
                    name="billingPreferences.notesTemplate"
                  />
                </label>
              </div>
            </section>
          </div>

          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-sm sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-900">
                Tenant-safe owner controls
              </p>
              <p className="text-sm text-slate-600">
                Every save is validated on the server, checked against the
                current clinic owner membership, and revalidated for{" "}
                <span className="font-medium text-slate-900">/settings</span>.
              </p>
            </div>
            <button
              className="inline-flex cursor-pointer items-center rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
              type="submit"
            >
              Save Clinic Settings
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
