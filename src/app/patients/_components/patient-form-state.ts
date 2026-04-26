export type PatientFormField =
  | "firstName"
  | "lastName"
  | "dateOfBirth"
  | "sex"
  | "phone"
  | "email"
  | "addressLine1"
  | "addressLine2"
  | "city"
  | "stateOrRegion"
  | "postalCode"
  | "externalReference"
  | "notes";

export type PatientFormActionState =
  | {
      ok: false;
      message: string;
      fieldErrors: Partial<Record<PatientFormField, string>>;
    }
  | { ok: true; message?: undefined; fieldErrors?: undefined };

export const initialPatientFormState: PatientFormActionState = { ok: true };
