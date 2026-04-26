"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { AppointmentStatus } from "@prisma/client";

import { writeAuditLog } from "@/lib/audit/audit-log";
import {
  cancelAppointment,
  createAppointment,
  rescheduleAppointment,
  updateAppointment,
  updateAppointmentStatus,
  type AppointmentMutationResult,
  type AppointmentStatusMutationResult,
} from "@/lib/appointments/appointments";
import {
  createAppointmentInputSchema,
  rescheduleAppointmentInputSchema,
  updateAppointmentInputSchema,
  updateAppointmentStatusInputSchema,
} from "@/lib/validations/appointment";
import type {
  AppointmentFormActionState,
  AppointmentFormField,
} from "./_components/appointment-form-state";

const appointmentValidationMessage =
  "Appointment was not saved. Review the highlighted fields and try again.";

const appointmentFormFields = [
  "patientId",
  "scheduleDate",
  "startTime",
  "endTime",
  "assignedStaffMembershipId",
  "chairOrRoom",
  "reason",
  "notes",
] satisfies AppointmentFormField[];

const fieldErrorMessages = {
  "Select an active patient in this clinic. Archived patients cannot receive new appointments.":
    "patientId",
  "Select active staff in this clinic.": "assignedStaffMembershipId",
  "Choose a time inside clinic business hours.": "startTime",
  "End time must be after start time.": "endTime",
  "That staff member already has an active appointment at this time.":
    "assignedStaffMembershipId",
  "That room already has an active appointment at this time.": "chairOrRoom",
} as const satisfies Record<string, AppointmentFormField>;

function getTextValue(payload: FormData, key: string) {
  const value = payload.get(key);
  return typeof value === "string" ? value : "";
}

function isAppointmentFormField(value: unknown): value is AppointmentFormField {
  return (
    typeof value === "string" &&
    appointmentFormFields.includes(value as AppointmentFormField)
  );
}

function createAppointmentPayload(payload: FormData) {
  return {
    patientId: getTextValue(payload, "patientId"),
    assignedStaffMembershipId: getTextValue(
      payload,
      "assignedStaffMembershipId",
    ),
    scheduleDate: getTextValue(payload, "scheduleDate"),
    startTime: getTextValue(payload, "startTime"),
    endTime: getTextValue(payload, "endTime"),
    reason: getTextValue(payload, "reason"),
    chairOrRoom: getTextValue(payload, "chairOrRoom"),
    notes: getTextValue(payload, "notes"),
  };
}

function updateAppointmentPayload(payload: FormData) {
  return {
    appointmentId: getTextValue(payload, "appointmentId"),
    patientId: getTextValue(payload, "patientId"),
    assignedStaffMembershipId: getTextValue(
      payload,
      "assignedStaffMembershipId",
    ),
    reason: getTextValue(payload, "reason"),
    chairOrRoom: getTextValue(payload, "chairOrRoom"),
    notes: getTextValue(payload, "notes"),
  };
}

function rescheduleAppointmentPayload(payload: FormData) {
  return {
    appointmentId: getTextValue(payload, "appointmentId"),
    scheduleDate: getTextValue(payload, "scheduleDate"),
    startTime: getTextValue(payload, "startTime"),
    endTime: getTextValue(payload, "endTime"),
  };
}

function toAppointmentFormErrorState(
  issues: { path: PropertyKey[]; message: string }[],
): AppointmentFormActionState {
  const fieldErrors: Partial<Record<AppointmentFormField, string>> = {};

  for (const issue of issues) {
    const field = issue.path[0];

    if (isAppointmentFormField(field) && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }

  return {
    ok: false,
    message: appointmentValidationMessage,
    fieldErrors,
  };
}

function toAppointmentDomainErrorState(error: unknown): AppointmentFormActionState {
  const message =
    error instanceof Error ? error.message : "Appointment could not be saved.";
  const field = fieldErrorMessages[message as keyof typeof fieldErrorMessages];

  return {
    ok: false,
    message: appointmentValidationMessage,
    fieldErrors: field ? { [field]: message } : {},
  };
}

function revalidateAppointmentPaths(result: AppointmentMutationResult) {
  revalidatePath("/appointments");
  revalidatePath("/");
  revalidatePath(`/appointments/${result.appointmentId}`);
  revalidatePath(`/patients/${result.patientId}`);
}

async function auditAppointmentMutation(
  result: AppointmentMutationResult,
  action: string,
  summary: string,
) {
  if (!result.changed) {
    return;
  }

  await writeAuditLog({
    clinicId: result.clinicId,
    actorMembershipId: result.actorMembershipId,
    entityType: "appointment",
    entityId: result.appointmentId,
    action,
    summary,
    metadata: { changedFields: result.changedFields },
  });
}

async function auditAppointmentStatusMutation(
  result: AppointmentStatusMutationResult,
  action: string,
  summary: string,
) {
  if (!result.changed) {
    return;
  }

  await writeAuditLog({
    clinicId: result.clinicId,
    actorMembershipId: result.actorMembershipId,
    entityType: "appointment",
    entityId: result.appointmentId,
    action,
    summary,
    metadata: {
      changedFields: result.changedFields,
      previousStatus: result.previousStatus,
      newStatus: result.newStatus,
    },
  });
}

export async function createAppointmentAction(
  _previousState: AppointmentFormActionState,
  payload: FormData,
) {
  const parsed = createAppointmentInputSchema.safeParse(
    createAppointmentPayload(payload),
  );

  if (!parsed.success) {
    return toAppointmentFormErrorState(parsed.error.issues);
  }

  let result: AppointmentMutationResult;

  try {
    result = await createAppointment(parsed.data);
  } catch (error) {
    return toAppointmentDomainErrorState(error);
  }

  await auditAppointmentMutation(
    result,
    "appointment.created",
    "Created appointment.",
  );
  revalidateAppointmentPaths(result);
  redirect(`/appointments/${result.appointmentId}?status=created`);
}

export async function updateAppointmentAction(
  _previousState: AppointmentFormActionState,
  payload: FormData,
) {
  const parsed = updateAppointmentInputSchema.safeParse(
    updateAppointmentPayload(payload),
  );

  if (!parsed.success) {
    return toAppointmentFormErrorState(parsed.error.issues);
  }

  let result: AppointmentMutationResult;

  try {
    result = await updateAppointment(parsed.data);
  } catch (error) {
    return toAppointmentDomainErrorState(error);
  }

  await auditAppointmentMutation(
    result,
    "appointment.updated",
    "Updated appointment.",
  );
  revalidateAppointmentPaths(result);
  redirect(`/appointments/${result.appointmentId}?status=updated`);
}

export async function rescheduleAppointmentAction(
  _previousState: AppointmentFormActionState,
  payload: FormData,
) {
  const parsed = rescheduleAppointmentInputSchema.safeParse(
    rescheduleAppointmentPayload(payload),
  );

  if (!parsed.success) {
    return toAppointmentFormErrorState(parsed.error.issues);
  }

  let result: AppointmentMutationResult;

  try {
    result = await rescheduleAppointment(parsed.data);
  } catch (error) {
    return toAppointmentDomainErrorState(error);
  }

  await auditAppointmentMutation(
    result,
    "appointment.rescheduled",
    "Rescheduled appointment.",
  );
  revalidateAppointmentPaths(result);
  redirect(`/appointments/${result.appointmentId}?status=rescheduled`);
}

export async function cancelAppointmentAction(payload: FormData) {
  const result = await cancelAppointment({
    appointmentId: getTextValue(payload, "appointmentId"),
    notes: getTextValue(payload, "notes"),
  });

  await auditAppointmentStatusMutation(
    result,
    "appointment.cancelled",
    "Cancelled appointment.",
  );
  revalidateAppointmentPaths(result);
  redirect(`/appointments/${result.appointmentId}?status=cancelled`);
}

export async function updateAppointmentStatusAction(payload: FormData) {
  const parsed = updateAppointmentStatusInputSchema.parse({
    appointmentId: getTextValue(payload, "appointmentId"),
    status: getTextValue(payload, "status") as AppointmentStatus,
  });
  const result = await updateAppointmentStatus(parsed);

  await auditAppointmentStatusMutation(
    result,
    "appointment.status_changed",
    "Changed appointment status.",
  );
  revalidateAppointmentPaths(result);
  redirect(`/appointments/${result.appointmentId}?status=status-updated`);
}
