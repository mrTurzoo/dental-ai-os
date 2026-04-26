"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { TreatmentStatus } from "@prisma/client";

import { writeAuditLog } from "@/lib/audit/audit-log";
import {
  createTreatment,
  updateTreatment,
  updateTreatmentStatus,
  type TreatmentMutationResult,
  type TreatmentStatusMutationResult,
} from "@/lib/treatments/treatments";
import {
  createTreatmentInputSchema,
  updateTreatmentInputSchema,
  updateTreatmentStatusInputSchema,
} from "@/lib/validations/treatment";
import type {
  TreatmentFormActionState,
  TreatmentFormField,
} from "./_components/treatment-form-state";

const treatmentValidationMessage =
  "Treatment record could not be saved. Review the highlighted fields and confirm the patient, appointment, and assigned staff belong to this clinic.";

const treatmentFormFields = [
  "patientId",
  "appointmentId",
  "assignedDentistMembershipId",
  "assignedAssistantMembershipId",
  "code",
  "title",
  "summary",
  "draftNotes",
] satisfies TreatmentFormField[];

const fieldErrorMessages = {
  "Select an active patient in this clinic. Archived patients cannot receive new treatments.":
    ["patientId"],
  "Select an appointment for the same clinic and patient.": ["appointmentId"],
  "Select active clinical staff in this clinic.": [
    "assignedDentistMembershipId",
    "assignedAssistantMembershipId",
  ],
} as const satisfies Record<string, readonly TreatmentFormField[]>;

function getTextValue(payload: FormData, key: string) {
  const value = payload.get(key);
  return typeof value === "string" ? value : "";
}

function isTreatmentFormField(value: unknown): value is TreatmentFormField {
  return (
    typeof value === "string" &&
    treatmentFormFields.includes(value as TreatmentFormField)
  );
}

function treatmentPayload(payload: FormData) {
  return {
    patientId: getTextValue(payload, "patientId"),
    appointmentId: getTextValue(payload, "appointmentId"),
    assignedDentistMembershipId: getTextValue(
      payload,
      "assignedDentistMembershipId",
    ),
    assignedAssistantMembershipId: getTextValue(
      payload,
      "assignedAssistantMembershipId",
    ),
    code: getTextValue(payload, "code"),
    title: getTextValue(payload, "title"),
    summary: getTextValue(payload, "summary"),
    draftNotes: getTextValue(payload, "draftNotes"),
  };
}

function updateTreatmentPayload(payload: FormData) {
  return {
    appointmentId: getTextValue(payload, "appointmentId"),
    assignedDentistMembershipId: getTextValue(
      payload,
      "assignedDentistMembershipId",
    ),
    assignedAssistantMembershipId: getTextValue(
      payload,
      "assignedAssistantMembershipId",
    ),
    code: getTextValue(payload, "code"),
    title: getTextValue(payload, "title"),
    summary: getTextValue(payload, "summary"),
    draftNotes: getTextValue(payload, "draftNotes"),
  };
}

function toTreatmentFormErrorState(
  issues: { path: PropertyKey[]; message: string }[],
): TreatmentFormActionState {
  const fieldErrors: Partial<Record<TreatmentFormField, string>> = {};

  for (const issue of issues) {
    const field = issue.path[0];

    if (isTreatmentFormField(field) && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }

  return {
    ok: false,
    message: treatmentValidationMessage,
    fieldErrors,
  };
}

function toTreatmentDomainErrorState(error: unknown): TreatmentFormActionState {
  const message =
    error instanceof Error ? error.message : "Treatment record could not be saved.";
  const fields = fieldErrorMessages[message as keyof typeof fieldErrorMessages];
  const fieldErrors: Partial<Record<TreatmentFormField, string>> = {};

  for (const field of fields ?? []) {
    fieldErrors[field] = message;
  }

  return {
    ok: false,
    message: treatmentValidationMessage,
    fieldErrors,
  };
}

function revalidateTreatmentPaths(result: TreatmentMutationResult) {
  revalidatePath("/treatments");
  revalidatePath(`/treatments/${result.treatmentId}`);
  revalidatePath(`/patients/${result.patientId}`);
  if (result.appointmentId) {
    revalidatePath(`/appointments/${result.appointmentId}`);
  }
  revalidatePath("/");
}

function revalidateTreatmentStatusPaths(result: TreatmentStatusMutationResult) {
  revalidatePath("/treatments");
  revalidatePath(`/treatments/${result.treatmentId}`);
  revalidatePath(`/patients/${result.patientId}`);
  if (result.appointmentId) {
    revalidatePath(`/appointments/${result.appointmentId}`);
  }
  revalidatePath("/");
}

async function auditTreatmentMutation(
  result: TreatmentMutationResult,
  action: string,
  summary: string,
) {
  if (!result.changed) {
    return;
  }

  await writeAuditLog({
    clinicId: result.clinicId,
    actorMembershipId: result.actorMembershipId,
    entityType: "treatment",
    entityId: result.treatmentId,
    action,
    summary,
    metadata: { changedFields: result.changedFields },
  });
}

async function auditTreatmentStatusMutation(
  result: TreatmentStatusMutationResult,
) {
  const action =
    result.newStatus === "COMPLETED"
      ? "treatment.completed"
      : result.newStatus === "CANCELLED"
        ? "treatment.cancelled"
        : "treatment.status_changed";
  const summary =
    result.newStatus === "COMPLETED"
      ? "Completed treatment record."
      : result.newStatus === "CANCELLED"
        ? "Cancelled treatment record."
        : "Changed treatment status.";

  await writeAuditLog({
    clinicId: result.clinicId,
    actorMembershipId: result.actorMembershipId,
    entityType: "treatment",
    entityId: result.treatmentId,
    action,
    summary,
    metadata: {
      changedFields: result.changedFields,
      previousStatus: result.previousStatus,
      newStatus: result.newStatus,
    },
  });
}

export async function createTreatmentAction(
  _previousState: TreatmentFormActionState,
  payload: FormData,
) {
  const parsed = createTreatmentInputSchema.safeParse(treatmentPayload(payload));

  if (!parsed.success) {
    return toTreatmentFormErrorState(parsed.error.issues);
  }

  let result: TreatmentMutationResult;

  try {
    result = await createTreatment(parsed.data);
  } catch (error) {
    return toTreatmentDomainErrorState(error);
  }

  await auditTreatmentMutation(
    result,
    "treatment.created",
    "Created treatment record.",
  );
  revalidateTreatmentPaths(result);
  redirect(`/treatments/${result.treatmentId}?status=created`);
}

export async function updateTreatmentAction(
  _previousState: TreatmentFormActionState,
  payload: FormData,
) {
  const parsed = updateTreatmentInputSchema.safeParse({
    treatmentId: getTextValue(payload, "treatmentId"),
    ...updateTreatmentPayload(payload),
  });

  if (!parsed.success) {
    return toTreatmentFormErrorState(parsed.error.issues);
  }

  let result: TreatmentMutationResult;

  try {
    result = await updateTreatment(parsed.data);
  } catch (error) {
    return toTreatmentDomainErrorState(error);
  }

  await auditTreatmentMutation(
    result,
    "treatment.updated",
    "Updated treatment record.",
  );
  revalidateTreatmentPaths(result);
  redirect(`/treatments/${result.treatmentId}?status=updated`);
}

export async function updateTreatmentStatusAction(payload: FormData) {
  const parsed = updateTreatmentStatusInputSchema.parse({
    treatmentId: getTextValue(payload, "treatmentId"),
    status: getTextValue(payload, "status") as TreatmentStatus,
  });
  const result = await updateTreatmentStatus(parsed);

  await auditTreatmentStatusMutation(result);
  revalidateTreatmentStatusPaths(result);

  const statusQuery =
    result.newStatus === "COMPLETED"
      ? "completed"
      : result.newStatus === "CANCELLED"
        ? "cancelled"
        : "status-updated";

  redirect(`/treatments/${result.treatmentId}?status=${statusQuery}`);
}
