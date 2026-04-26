import { AppointmentStatus } from "@prisma/client";
import Link from "next/link";

import {
  listAppointmentSchedule,
  type AppointmentListItem,
} from "@/lib/appointments/appointments";

type AppointmentsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const statusLabels = {
  SCHEDULED: "Scheduled",
  CONFIRMED: "Confirmed",
  CHECKED_IN: "Checked in",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No-show",
} as const satisfies Record<AppointmentStatus, string>;

const inputClassName =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

const secondaryButtonClassName =
  "inline-flex h-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200";

function readSingleParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function formatPatientName(appointment: AppointmentListItem): string {
  return `${appointment.patient.firstName} ${appointment.patient.lastName}`;
}

function formatClinicTime(value: string, timezone: string): string {
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: timezone,
  }).format(new Date(value));
}

function formatClinicTimeRange(
  appointment: AppointmentListItem,
  timezone: string,
): string {
  return `${formatClinicTime(
    appointment.scheduledStartAt,
    timezone,
  )} - ${formatClinicTime(appointment.scheduledEndAt, timezone)}`;
}

function getStatusClassName(status: AppointmentStatus): string {
  switch (status) {
    case AppointmentStatus.CONFIRMED:
    case AppointmentStatus.COMPLETED:
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case AppointmentStatus.CHECKED_IN:
      return "border-sky-200 bg-sky-50 text-sky-800";
    case AppointmentStatus.CANCELLED:
      return "border-amber-200 bg-amber-50 text-amber-800";
    case AppointmentStatus.NO_SHOW:
      return "border-rose-200 bg-rose-50 text-rose-800";
    case AppointmentStatus.SCHEDULED:
    default:
      return "border-slate-200 bg-slate-50 text-slate-700";
  }
}

function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-md border px-2 py-1 text-xs font-semibold ${getStatusClassName(
        status,
      )}`}
    >
      {statusLabels[status]}
    </span>
  );
}

function AppointmentMobileCard({
  appointment,
  timezone,
}: {
  appointment: AppointmentListItem;
  timezone: string;
}) {
  return (
    <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-950">
            {formatClinicTimeRange(appointment, timezone)}
          </p>
          <h3 className="mt-1 font-semibold text-slate-950">
            {formatPatientName(appointment)}
          </h3>
        </div>
        <StatusBadge status={appointment.status} />
      </div>

      <dl className="mt-4 grid gap-3 text-sm text-slate-600">
        <div>
          <dt className="text-xs font-semibold uppercase text-slate-500">
            Assigned staff
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            {appointment.assignedStaff?.fullName ?? "Unassigned"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-slate-500">
            Chair/room
          </dt>
          <dd className="mt-1 font-medium text-slate-900">
            {appointment.chairOrRoom || "Unassigned"}
          </dd>
        </div>
      </dl>

      <Link
        className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
        href={`/appointments/${appointment.appointmentId}`}
      >
        View appointment
      </Link>
    </article>
  );
}

export default async function AppointmentsPage({
  searchParams,
}: AppointmentsPageProps) {
  const queryParams = searchParams ? await searchParams : {};
  const date = readSingleParam(queryParams.date);
  const status = readSingleParam(queryParams.status);
  const assignedStaffMembershipId = readSingleParam(
    queryParams.assignedStaffMembershipId,
  );
  const q = readSingleParam(queryParams.q);
  const data = await listAppointmentSchedule({
    date,
    status,
    assignedStaffMembershipId,
    q,
  });
  const appointmentCount = data.todayGroups.reduce(
    (count, group) => count + group.appointments.length,
    0,
  );

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3">
              <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-700 ring-1 ring-emerald-200">
                Appointments
              </span>
              <div className="space-y-2">
                <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
                  Clinic schedule
                </h1>
                <p className="max-w-3xl text-sm leading-6 text-slate-600">
                  Review today&apos;s clinic appointments and near-term patient
                  flow for the active clinic.
                </p>
              </div>
            </div>

            {data.canWrite ? (
              <Link
                className="inline-flex h-11 w-fit items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href="/appointments/new"
              >
                Create appointment
              </Link>
            ) : null}
          </div>
        </header>

        {!data.canWrite ? (
          <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
            You can view appointments. Schedule changes require appointment write access.
          </section>
        ) : null}

        <section className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <form className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] xl:items-end">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase text-slate-500">
                Schedule date
              </span>
              <input
                className={inputClassName}
                defaultValue={data.scheduleDate}
                name="date"
                type="date"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase text-slate-500">
                Status
              </span>
              <select
                className={inputClassName}
                defaultValue={data.status}
                name="status"
              >
                <option value="">All statuses</option>
                {Object.values(AppointmentStatus).map((appointmentStatus) => (
                  <option key={appointmentStatus} value={appointmentStatus}>
                    {statusLabels[appointmentStatus]}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase text-slate-500">
                Search
              </span>
              <input
                className={inputClassName}
                defaultValue={data.query}
                name="q"
                placeholder="Search patient or room"
                type="search"
              />
            </label>

            <input
              name="assignedStaffMembershipId"
              type="hidden"
              value={assignedStaffMembershipId}
            />

            <button className={secondaryButtonClassName} type="submit">
              Apply filters
            </button>
          </form>
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-1 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">
                  Today&apos;s agenda
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {appointmentCount} appointments on the selected clinic date.
                </p>
              </div>
            </div>

            {appointmentCount === 0 ? (
              <div className="px-5 py-12 text-center">
                <p className="text-sm font-semibold text-slate-950">
                  No appointments scheduled today
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                  Create an appointment for an active patient, or use the next 7 days panel to review upcoming clinic activity.
                </p>
                {data.canWrite ? (
                  <Link
                    className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                    href="/appointments/new"
                  >
                    Create appointment
                  </Link>
                ) : null}
              </div>
            ) : (
              <>
                <div className="grid gap-3 p-4 md:hidden">
                  {data.todayGroups.map((group) => (
                    <div className="grid gap-3" key={group.timeLabel}>
                      <p className="text-xs font-semibold uppercase text-slate-500">
                        {group.timeLabel}
                      </p>
                      {group.appointments.map((appointment) => (
                        <AppointmentMobileCard
                          appointment={appointment}
                          key={appointment.appointmentId}
                          timezone={data.timezone}
                        />
                      ))}
                    </div>
                  ))}
                </div>

                <div className="hidden overflow-x-auto md:block">
                  <table className="min-w-full text-left text-sm">
                    <caption className="sr-only">
                      Clinic appointment agenda for the selected date
                    </caption>
                    <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Time</th>
                        <th className="px-4 py-3">Patient</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Assigned staff</th>
                        <th className="px-4 py-3">Chair/room</th>
                        <th className="px-4 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {data.todayGroups.map((group) =>
                        group.appointments.map((appointment) => (
                          <tr
                            className="align-top transition-colors duration-200 hover:bg-slate-50"
                            key={appointment.appointmentId}
                          >
                            <td className="px-4 py-4 font-medium text-slate-950">
                              {formatClinicTimeRange(appointment, data.timezone)}
                            </td>
                            <td className="px-4 py-4 font-medium text-slate-950">
                              {formatPatientName(appointment)}
                            </td>
                            <td className="px-4 py-4">
                              <StatusBadge status={appointment.status} />
                            </td>
                            <td className="px-4 py-4 text-slate-700">
                              {appointment.assignedStaff?.fullName ?? "Unassigned"}
                            </td>
                            <td className="px-4 py-4 text-slate-700">
                              {appointment.chairOrRoom || "Unassigned"}
                            </td>
                            <td className="px-4 py-4">
                              <Link
                                className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                                href={`/appointments/${appointment.appointmentId}`}
                              >
                                View appointment
                              </Link>
                            </td>
                          </tr>
                        )),
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>

          <aside className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-lg font-semibold text-slate-950">
                Next 7 days
              </h2>
            </div>
            <div className="divide-y divide-slate-200">
              {data.nearTermDays.every((day) => day.appointmentCount === 0) ? (
                <div className="px-5 py-8 text-center">
                  <p className="text-sm font-semibold text-slate-950">
                    No upcoming appointments
                  </p>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-600">
                    The next 7 days are clear for this clinic.
                  </p>
                </div>
              ) : (
                data.nearTermDays.map((day) => (
                  <div className="px-5 py-4" key={day.date}>
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-sm font-semibold text-slate-950">
                        {day.dateLabel}
                      </h3>
                      <span className="text-xs font-semibold uppercase text-slate-500">
                        {day.appointmentCount}
                      </span>
                    </div>
                    {day.appointmentCount > 0 ? (
                      <div className="mt-3 grid gap-2">
                        {day.appointments.map((appointment) => (
                          <Link
                            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 transition-colors duration-200 hover:border-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                            href={appointment.href}
                            key={appointment.appointmentId}
                          >
                            <span className="flex items-center justify-between gap-3">
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold text-slate-950">
                                  {appointment.patientLabel}
                                </span>
                                <span className="mt-0.5 block text-xs font-medium text-slate-600">
                                  {appointment.timeRange}
                                </span>
                              </span>
                              <StatusBadge status={appointment.status} />
                            </span>
                          </Link>
                        ))}
                        {day.moreHref ? (
                          <Link
                            className="text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                            href={day.moreHref}
                          >
                            +{day.appointmentCount - 3} more
                          </Link>
                        ) : null}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-slate-600">
                        No appointments.
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
