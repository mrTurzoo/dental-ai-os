import Link from "next/link";

import { updateTreatmentAction } from "@/app/treatments/actions";
import { TreatmentForm } from "@/app/treatments/_components/treatment-form";
import {
  getTreatmentFormData,
  getTreatmentFormOptions,
} from "@/lib/treatments/treatments";

type EditTreatmentPageProps = {
  params: Promise<{ id: string }>;
};

function ClosedStatePanel({ message }: { message: string }) {
  return (
    <section className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900 shadow-sm">
      {message}
    </section>
  );
}

function EditTreatmentShell({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm">
          <div className="space-y-3">
            <Link
              className="inline-flex w-fit text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
              href={`/treatments/${id}`}
            >
              Back to treatment
            </Link>
            <div className="space-y-2">
              <h1 className="text-[28px] font-semibold leading-tight text-slate-950">
                Edit treatment
              </h1>
              <p className="max-w-3xl text-sm leading-6 text-slate-600">
                Update assignment, summary, and draft operational note details.
              </p>
            </div>
          </div>
        </header>

        {children}
      </div>
    </main>
  );
}

export default async function EditTreatmentPage({
  params,
}: EditTreatmentPageProps) {
  const { id } = await params;
  const treatment = await getTreatmentFormData(id).catch((error) => ({
    error:
      error instanceof Error
        ? error.message
        : "Treatment record could not be saved.",
  }));

  if ("error" in treatment) {
    return (
      <EditTreatmentShell id={id}>
        <ClosedStatePanel message={treatment.error} />
      </EditTreatmentShell>
    );
  }

  const options = await getTreatmentFormOptions({
    patientId: treatment.patientId,
    appointmentId: treatment.appointmentId || undefined,
  });

  return (
    <EditTreatmentShell id={id}>
      <TreatmentForm
        action={updateTreatmentAction}
        mode="edit"
        options={options}
        submitLabel="Save treatment"
        treatment={treatment}
        treatmentId={id}
      />
    </EditTreatmentShell>
  );
}
