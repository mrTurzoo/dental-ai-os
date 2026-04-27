import "server-only";

import { AiArtifactStatus } from "@prisma/client";

export const generatedAiArtifactStatuses = [
  AiArtifactStatus.GENERATED,
] as const;

export const reviewedAiArtifactStatuses = [
  AiArtifactStatus.APPROVED,
  AiArtifactStatus.REJECTED,
  AiArtifactStatus.DISCARDED,
] as const;

export function isGeneratedAiArtifactStatus(status: AiArtifactStatus): boolean {
  return status === AiArtifactStatus.GENERATED;
}

export function isClosedAiArtifactStatus(status: AiArtifactStatus): boolean {
  return (
    status === AiArtifactStatus.APPROVED ||
    status === AiArtifactStatus.REJECTED ||
    status === AiArtifactStatus.DISCARDED
  );
}

export function canReviewAiArtifact(status: AiArtifactStatus): boolean {
  return isGeneratedAiArtifactStatus(status);
}

export function assertCanReviewAiArtifact(status: AiArtifactStatus): void {
  if (!canReviewAiArtifact(status)) {
    throw new Error("Only generated AI drafts can be reviewed in Phase 8.");
  }
}

export function getAiArtifactClosedStateLabel(
  status: AiArtifactStatus,
): string {
  switch (status) {
    case AiArtifactStatus.APPROVED:
      return "Approved";
    case AiArtifactStatus.REJECTED:
      return "Rejected";
    case AiArtifactStatus.DISCARDED:
      return "Discarded";
    case AiArtifactStatus.GENERATED:
      return "Generated";
  }
}
