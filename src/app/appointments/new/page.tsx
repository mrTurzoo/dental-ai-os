import Link from "next/link";

import { AppointmentForm } from "../_components/appointment-form";
import { createAppointmentAction } from "../actions";
import { getAppointmentFormOptions } from "@/lib/appointments/appointments";

type NewAppointmentPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function readSingleParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function NewAppointmentPage({
  searchParams,
}: NewAppointmentPageProps) {
  const queryParams = searchParams ? await searchParams : {};
  const patientId = readSingleParam(queryParams.patientId);
  const options = await getAppointmentFormOptions();

  return (
    <main className="da-page">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="space-y-3">
            <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-700 ring-1 ring-emerald-200">
              Appointments
            </span>
            <div className="space-y-2">
              <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
                Create appointment
              </h1>
              <Link
                className="inline-flex w-fit text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href="/appointments"
              >
                Back to appointments
              </Link>
            </div>
          </div>
        </header>

          <AppointmentForm
            action={createAppointmentAction}
            defaultDurationMinutes={options.defaultDurationMinutes}
            defaults={{ patientId: patientId || undefined }}
            mode="create"
            options={options}
            submitLabel="Create appointment"
        />
      </div>
    </main>
  );
}
