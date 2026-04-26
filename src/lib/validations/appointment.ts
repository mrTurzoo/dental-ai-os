import "server-only";

import { z } from "zod";

const APPOINTMENT_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const APPOINTMENT_TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

const appointmentStatusValues = [
  "SCHEDULED",
  "CONFIRMED",
  "CHECKED_IN",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
] as const;

const appointmentIdSchema = z.string().trim().min(1).max(64);
const patientIdSchema = z.string().trim().min(1).max(64);
const staffMembershipIdSchema = z.string().trim().min(1).max(64);
const scheduleDateSchema = z.string().regex(APPOINTMENT_DATE_PATTERN);
const appointmentTimeSchema = z.string().regex(APPOINTMENT_TIME_PATTERN);
const appointmentStatusSchema = z.enum(appointmentStatusValues);
const reasonSchema = z.string().trim().min(1).max(120);

const emptyStringToUndefined = (value: unknown) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length === 0 ? undefined : trimmedValue;
};

const optionalText = (maxLength: number) =>
  z.preprocess(emptyStringToUndefined, z.string().trim().max(maxLength).optional());

const optionalStaffMembershipIdSchema = z.preprocess(
  emptyStringToUndefined,
  staffMembershipIdSchema.optional(),
);

export const appointmentScheduleQueryInputSchema = z.strictObject({
  scheduleDate: scheduleDateSchema,
  assignedStaffMembershipId: optionalStaffMembershipIdSchema,
  status: appointmentStatusSchema.optional(),
  query: optionalText(120),
});

export const createAppointmentInputSchema = z.strictObject({
  patientId: patientIdSchema,
  assignedStaffMembershipId: optionalStaffMembershipIdSchema,
  scheduleDate: scheduleDateSchema,
  startTime: appointmentTimeSchema,
  endTime: appointmentTimeSchema,
  reason: reasonSchema,
  chairOrRoom: optionalText(80),
  notes: optionalText(500),
});

export const updateAppointmentInputSchema = z.strictObject({
  appointmentId: appointmentIdSchema,
  patientId: patientIdSchema,
  assignedStaffMembershipId: optionalStaffMembershipIdSchema,
  scheduleDate: scheduleDateSchema,
  startTime: appointmentTimeSchema,
  endTime: appointmentTimeSchema,
  status: appointmentStatusSchema,
  reason: reasonSchema,
  chairOrRoom: optionalText(80),
  notes: optionalText(500),
});

export const rescheduleAppointmentInputSchema = z.strictObject({
  appointmentId: appointmentIdSchema,
  scheduleDate: scheduleDateSchema,
  startTime: appointmentTimeSchema,
  endTime: appointmentTimeSchema,
});

export const cancelAppointmentInputSchema = z.strictObject({
  appointmentId: appointmentIdSchema,
  notes: optionalText(500),
});

export const updateAppointmentStatusInputSchema = z.strictObject({
  appointmentId: appointmentIdSchema,
  status: appointmentStatusSchema,
});

export type AppointmentScheduleQueryInput = z.infer<
  typeof appointmentScheduleQueryInputSchema
>;
export type CreateAppointmentInput = z.infer<typeof createAppointmentInputSchema>;
export type UpdateAppointmentInput = z.infer<typeof updateAppointmentInputSchema>;
export type RescheduleAppointmentInput = z.infer<
  typeof rescheduleAppointmentInputSchema
>;
export type CancelAppointmentInput = z.infer<typeof cancelAppointmentInputSchema>;
export type UpdateAppointmentStatusInput = z.infer<
  typeof updateAppointmentStatusInputSchema
>;
