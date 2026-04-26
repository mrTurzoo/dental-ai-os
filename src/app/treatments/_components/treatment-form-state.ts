export type TreatmentFormField =
  | "patientId"
  | "appointmentId"
  | "assignedDentistMembershipId"
  | "assignedAssistantMembershipId"
  | "code"
  | "title"
  | "summary"
  | "draftNotes";

export type TreatmentFormActionState =
  | { ok: true }
  | {
      ok: false;
      message: string;
      fieldErrors: Partial<Record<TreatmentFormField, string>>;
    };

export const initialTreatmentFormState: TreatmentFormActionState = {
  ok: true,
};
