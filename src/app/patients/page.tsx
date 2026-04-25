import { PatientStatus } from "@prisma/client";
import Link from "next/link";

import { listPatients, type PatientListItem } from "@/lib/patients/patients";

type PatientsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const searchInputClassName =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

const secondaryButtonClassName =
  "inline-flex h-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200";

function readSingleParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function formatPatientName(patient: PatientListItem): string {
  return `${patient.firstName} ${patient.lastName}`;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function getStatusClassName(status: PatientStatus): string {
  if (status === PatientStatus.ARCHIVED) {
    return "border-amber-200 bg-amber-50 text-amber-800";
  }

  return "border-emerald-200 bg-emerald-50 text-emerald-800";
}

function ContactSummary({ patient }: { patient: PatientListItem }) {
  const contactRows = [patient.phone, patient.email].filter(Boolean);

  if (contactRows.length === 0) {
    return <span className="text-slate-500">No contact on file</span>;
  }

  return (
    <span className="flex flex-col gap-1">
      {contactRows.map((contact) => (
        <span className="break-all" key={contact}>
          {contact}
        </span>
      ))}
    </span>
  );
}

function StatusBadge({ status }: { status: PatientStatus }) {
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

export default async function PatientsPage({ searchParams }: PatientsPageProps) {
  const queryParams = searchParams ? await searchParams : {};
  const q = readSingleParam(queryParams.q).trim();
  const archived = readSingleParam(queryParams.archived);
  const data = await listPatients({
    query: q,
    includeArchived: archived === "1",
  });

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3">
              <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-700 ring-1 ring-emerald-200">
                Patient CRM
              </span>
              <div className="space-y-2">
                <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
                  Patient Directory
                </h1>
                <p className="max-w-3xl text-sm leading-6 text-slate-600">
                  Search and manage demo patient records scoped to the current
                  clinic.
                </p>
              </div>
            </div>

            {data.canWrite ? (
              <Link
                className="inline-flex h-11 w-fit items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href="/patients/new"
              >
                Add patient
              </Link>
            ) : null}
          </div>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <form className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-center">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase text-slate-500">
                Search
              </span>
              <input
                className={searchInputClassName}
                defaultValue={data.query}
                name="q"
                placeholder="Search name, phone, email, or chart number"
                type="search"
              />
            </label>

            <label className="flex h-11 items-center gap-2 self-end rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700">
              <input
                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-200"
                defaultChecked={data.includeArchived}
                name="archived"
                type="checkbox"
                value="1"
              />
              Show archived patients
            </label>

            <button className={secondaryButtonClassName} type="submit">
              Search
            </button>
          </form>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-1 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                Clinic patients
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Showing up to {data.resultLimit} matching records.
              </p>
            </div>
            <p className="text-sm font-medium text-slate-600">
              {data.patients.length} shown
            </p>
          </div>

          {data.patients.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm font-semibold text-slate-950">
                No patients found
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                Create the first demo patient record for this clinic, or adjust
                the search and archived filters.
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-3 p-4 md:hidden">
                {data.patients.map((patient) => (
                  <article
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                    key={patient.patientId}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-slate-950">
                          {formatPatientName(patient)}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600">
                          Born {formatDate(patient.dateOfBirth)}
                        </p>
                      </div>
                      <StatusBadge status={patient.status} />
                    </div>

                    <dl className="mt-4 grid gap-3 text-sm text-slate-600">
                      <div>
                        <dt className="text-xs font-semibold uppercase text-slate-500">
                          Contact
                        </dt>
                        <dd className="mt-1 text-slate-800">
                          <ContactSummary patient={patient} />
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold uppercase text-slate-500">
                          External reference
                        </dt>
                        <dd className="mt-1 font-medium text-slate-900">
                          {patient.externalReference || "Unassigned"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold uppercase text-slate-500">
                          Updated
                        </dt>
                        <dd className="mt-1 font-medium text-slate-900">
                          {formatDateTime(patient.updatedAt)}
                        </dd>
                      </div>
                    </dl>

                    <Link
                      className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                      href={`/patients/${patient.patientId}`}
                    >
                      View patient
                    </Link>
                  </article>
                ))}
              </div>

              <div className="hidden overflow-x-auto md:block">
                <table className="min-w-full text-left text-sm">
                  <caption className="sr-only">
                    Clinic-scoped patient directory
                  </caption>
                  <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Patient name</th>
                      <th className="px-4 py-3">Date of birth</th>
                      <th className="px-4 py-3">Phone/email</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">External reference</th>
                      <th className="px-4 py-3">Updated date</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {data.patients.map((patient) => (
                      <tr
                        className="align-top transition-colors duration-200 hover:bg-slate-50"
                        key={patient.patientId}
                      >
                        <td className="px-4 py-4 font-medium text-slate-950">
                          {formatPatientName(patient)}
                        </td>
                        <td className="px-4 py-4 text-slate-700">
                          {formatDate(patient.dateOfBirth)}
                        </td>
                        <td className="px-4 py-4 text-slate-700">
                          <ContactSummary patient={patient} />
                        </td>
                        <td className="px-4 py-4">
                          <StatusBadge status={patient.status} />
                        </td>
                        <td className="px-4 py-4 text-slate-700">
                          {patient.externalReference || "Unassigned"}
                        </td>
                        <td className="px-4 py-4 text-slate-700">
                          {formatDateTime(patient.updatedAt)}
                        </td>
                        <td className="px-4 py-4">
                          <Link
                            className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                            href={`/patients/${patient.patientId}`}
                          >
                            View patient
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
