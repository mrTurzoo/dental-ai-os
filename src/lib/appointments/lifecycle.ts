import "server-only";

import type { AppointmentStatus } from "@prisma/client";

export const terminalAppointmentStatuses = [
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
] as const satisfies readonly AppointmentStatus[];

export const activeAppointmentStatuses = [
  "SCHEDULED",
  "CONFIRMED",
  "CHECKED_IN",
] as const satisfies readonly AppointmentStatus[];

export const allowedAppointmentStatusTransitions = {
  SCHEDULED: ["CONFIRMED", "CHECKED_IN", "CANCELLED", "NO_SHOW"],
  CONFIRMED: ["CHECKED_IN", "CANCELLED", "NO_SHOW"],
  CHECKED_IN: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: [],
} as const satisfies Record<AppointmentStatus, readonly AppointmentStatus[]>;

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
