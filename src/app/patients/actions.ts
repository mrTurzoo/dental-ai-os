"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { writeAuditLog } from "@/lib/audit/audit-log";
import {
  archivePatient,
  createPatient,
  updatePatient,
} from "@/lib/patients/patients";
import {
  createPatientInputSchema,
  updatePatientInputSchema,
} from "@/lib/validations/patient";
import type {
  PatientFormActionState,
  PatientFormField,
} from "./_components/patient-form-state";

const patientValidationMessage =
  "Patient record could not be saved. Review the highlighted fields and try again.";

const patientFormFields = [
  "firstName",
  "lastName",
  "dateOfBirth",
  "sex",
  "phone",
  "email",
  "addressLine1",
  "addressLine2",
  "city",
  "stateOrRegion",
  "postalCode",
  "externalReference",
  "notes",
] satisfies PatientFormField[];

function getTextValue(payload: FormData, key: string) {
  const value = payload.get(key);
  return typeof value === "string" ? value : "";
}

function isPatientFormField(value: unknown): value is PatientFormField {
  return (
    typeof value === "string" &&
    patientFormFields.includes(value as PatientFormField)
  );
}

function createPatientPayload(payload: FormData) {
  return {
    firstName: getTextValue(payload, "firstName"),
    lastName: getTextValue(payload, "lastName"),
    dateOfBirth: getTextValue(payload, "dateOfBirth"),
    sex: getTextValue(payload, "sex"),
    phone: getTextValue(payload, "phone"),
    email: getTextValue(payload, "email"),
    addressLine1: getTextValue(payload, "addressLine1"),
    addressLine2: getTextValue(payload, "addressLine2"),
    city: getTextValue(payload, "city"),
    stateOrRegion: getTextValue(payload, "stateOrRegion"),
    postalCode: getTextValue(payload, "postalCode"),
    externalReference: getTextValue(payload, "externalReference"),
    notes: getTextValue(payload, "notes"),
  };
}

function toPatientFormErrorState(
  issues: { path: PropertyKey[]; message: string }[],
): PatientFormActionState {
  const fieldErrors: Partial<Record<PatientFormField, string>> = {};

  for (const issue of issues) {
    const field = issue.path[0];

    if (isPatientFormField(field) && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }

  return {
    ok: false,
    message: patientValidationMessage,
    fieldErrors,
  };
}

export async function createPatientAction(
  _previousState: PatientFormActionState,
  payload: FormData,
) {
  const parsed = createPatientInputSchema.safeParse(createPatientPayload(payload));

  if (!parsed.success) {
    return toPatientFormErrorState(parsed.error.issues);
  }

  const result = await createPatient(parsed.data);

  await writeAuditLog({
    clinicId: result.clinicId,
    actorMembershipId: result.actorMembershipId,
    entityType: "patient",
    entityId: result.patientId,
    action: "created",
    summary: "Created patient record.",
    metadata: { changedFields: result.changedFields },
  });

  revalidatePath("/patients");
  revalidatePath("/");
  redirect(`/patients/${result.patientId}?status=created`);
}

export async function updatePatientAction(
  _previousState: PatientFormActionState,
  payload: FormData,
) {
  const parsed = updatePatientInputSchema.safeParse({
    patientId: getTextValue(payload, "patientId"),
    ...createPatientPayload(payload),
  });

  if (!parsed.success) {
    return toPatientFormErrorState(parsed.error.issues);
  }

  const result = await updatePatient(parsed.data);

  if (result.changed) {
    await writeAuditLog({
      clinicId: result.clinicId,
      actorMembershipId: result.actorMembershipId,
      entityType: "patient",
      entityId: result.patientId,
      action: "updated",
      summary: "Updated patient record.",
      metadata: { changedFields: result.changedFields },
    });
  }

  revalidatePath("/patients");
  revalidatePath(`/patients/${result.patientId}`);
  revalidatePath("/");
  redirect(`/patients/${result.patientId}?status=updated`);
}

export async function archivePatientAction(payload: FormData) {
  const result = await archivePatient({
    patientId: getTextValue(payload, "patientId"),
  });

  if (result.changed) {
    await writeAuditLog({
      clinicId: result.clinicId,
      actorMembershipId: result.actorMembershipId,
      entityType: "patient",
      entityId: result.patientId,
      action: "archived",
      summary: "Archived patient record.",
      metadata: {
        changedFields: ["status", "archivedAt"],
        previousStatus: result.previousStatus,
        newStatus: result.newStatus,
      },
    });
  }

  revalidatePath("/patients");
  revalidatePath(`/patients/${result.patientId}`);
  revalidatePath("/");
  redirect(`/patients/${result.patientId}?status=archived`);
}
