import "server-only";

import type { TreatmentStatus } from "@prisma/client";

export const terminalTreatmentStatuses: readonly TreatmentStatus[] = [
  "COMPLETED",
  "CANCELLED",
] as const;

export const allowedTreatmentStatusTransitions: Record<
  TreatmentStatus,
  readonly TreatmentStatus[]
> = {
  PLANNED: ["IN_PROGRESS", "COMPLETED", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function isTerminalTreatmentStatus(status: TreatmentStatus) {
  return terminalTreatmentStatuses.includes(status);
}

export function canTransitionTreatmentStatus(
  from: TreatmentStatus,
  to: TreatmentStatus,
) {
  return allowedTreatmentStatusTransitions[from].includes(to);
}
