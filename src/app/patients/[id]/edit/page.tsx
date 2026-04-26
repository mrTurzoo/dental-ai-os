import Link from "next/link";

import { PatientForm } from "../../_components/patient-form";
import { updatePatientAction } from "../../actions";
import { getPatientFormData } from "@/lib/patients/patients";

type EditPatientPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditPatientPage({
  params,
}: EditPatientPageProps) {
  const { id } = await params;
  const patient = await getPatientFormData(id);
  const submitLabel = "Save changes";

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="space-y-3">
            <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-700 ring-1 ring-emerald-200">
              Patient CRM
            </span>
            <div className="space-y-2">
              <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
                Edit patient
              </h1>
              <Link
                className="inline-flex w-fit text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                href={`/patients/${id}`}
              >
                Return to patient details
              </Link>
            </div>
          </div>
        </header>

        <PatientForm
          action={updatePatientAction}
          mode="edit"
          patient={patient}
          patientId={id}
          submitLabel={submitLabel}
        />
      </div>
    </main>
  );
}
