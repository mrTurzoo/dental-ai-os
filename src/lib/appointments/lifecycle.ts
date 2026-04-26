import "server-only";

import type { AppointmentStatus } from "@prisma/client";

export const terminalAppointmentStatuses: readonly AppointmentStatus[] = [
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
] as const;

export const activeAppointmentStatuses: readonly AppointmentStatus[] = [
  "SCHEDULED",
  "CONFIRMED",
  "CHECKED_IN",
] as const;

export const allowedAppointmentStatusTransitions: Record<
  AppointmentStatus,
  readonly AppointmentStatus[]
> = {
  SCHEDULED: ["CONFIRMED", "CHECKED_IN", "CANCELLED", "NO_SHOW"],
  CONFIRMED: ["CHECKED_IN", "CANCELLED", "NO_SHOW"],
  CHECKED_IN: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: [],
};

export function isTerminalAppointmentStatus(status: AppointmentStatus) {
  return terminalAppointmentStatuses.includes(status);
}

export function canRescheduleAppointment(status: AppointmentStatus) {
  return !isTerminalAppointmentStatus(status);
}

export function canTransitionAppointmentStatus(
  from: AppointmentStatus,
  to: AppointmentStatus,
) {
  return allowedAppointmentStatusTransitions[from].includes(to);
}
