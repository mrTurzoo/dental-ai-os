export type AppointmentFormField =
  | "patientId"
  | "scheduleDate"
  | "startTime"
  | "endTime"
  | "assignedStaffMembershipId"
  | "chairOrRoom"
  | "reason"
  | "notes";

export type AppointmentFormActionState =
  | {
      ok: true;
      message: "";
      fieldErrors: Partial<Record<AppointmentFormField, string>>;
    }
  | {
      ok: false;
      message: string;
      fieldErrors: Partial<Record<AppointmentFormField, string>>;
    };

export const initialAppointmentFormState: AppointmentFormActionState = {
  ok: true,
  message: "",
  fieldErrors: {},
};
