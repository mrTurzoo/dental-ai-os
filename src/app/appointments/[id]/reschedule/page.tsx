import Link from "next/link";

import { AppointmentForm } from "../../_components/appointment-form";
import { rescheduleAppointmentAction } from "../../actions";
import {
  getAppointmentFormData,
  getAppointmentFormOptions,
} from "@/lib/appointments/appointments";

type RescheduleAppointmentPageProps = {
  params: Promise<{ id: string }>;
};

export default async function RescheduleAppointmentPage({
  params,
}: RescheduleAppointmentPageProps) {
  const { id } = await params;
  const [appointment, options] = await Promise.all([
    getAppointmentFormData(id),
    getAppointmentFormOptions(),
  ]);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="space-y-3">
            <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-700 ring-1 ring-emerald-200">
              Appointments
            </span>
            <div className="space-y-2">
              <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
                Reschedule appointment
              </h1>
              <Link
                className="inline-flex w-fit text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href={`/appointments/${id}`}
              >
                Back to appointment
              </Link>
            </div>
          </div>
        </header>

        <AppointmentForm
          action={rescheduleAppointmentAction}
          appointment={appointment}
          appointmentId={id}
          defaultDurationMinutes={options.defaultDurationMinutes}
          mode="reschedule"
          options={options}
          submitLabel="Reschedule appointment"
        />
      </div>
    </main>
  );
}
