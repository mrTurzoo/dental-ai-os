"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { writeAuditLog } from "@/lib/audit/audit-log";
import {
  approveAiArtifact,
  discardAiArtifact,
  rejectAiArtifact,
  requestAiDraft,
  type AiArtifactMutationAuditMetadata,
} from "@/lib/ai/ai-artifacts";
import {
  requestAiDraftInputSchema,
  reviewAiArtifactInputSchema,
} from "@/lib/validations/ai";

export type AiDraftActionState = {
  ok: boolean;
  message: string;
};

type Payload = {
  get(key: string): unknown;
};

const requestErrorState = {
  ok: false,
  message:
    "AI draft could not be requested. Review the selected draft type and linked clinic context, then try again without adding sensitive free-text.",
} satisfies AiDraftActionState;

const reviewErrorState = {
  ok: false,
  message: "AI draft review could not be saved. Refresh the draft and try again.",
} satisfies AiDraftActionState;

function getTextValue(payload: Payload, key: string) {
  const value = payload.get(key);
  return typeof value === "string" ? value : "";
}

function requestPayload(payload: Payload) {
  return {
    artifactType: getTextValue(payload, "artifactType"),
    patientId: getTextValue(payload, "patientId"),
    appointmentId: getTextValue(payload, "appointmentId"),
    treatmentId: getTextValue(payload, "treatmentId"),
    purpose: getTextValue(payload, "purpose"),
  };
}

function artifactPayload(payload: Payload) {
  return {
    artifactId: getTextValue(payload, "artifactId"),
  };
}

function revalidateAiPaths(result: AiArtifactMutationAuditMetadata) {
  revalidatePath("/ai");
  revalidatePath(`/ai/${result.artifactId}`);
  if (result.patientId) {
    revalidatePath(`/patients/${result.patientId}`);
  }
  if (result.appointmentId) {
    revalidatePath(`/appointments/${result.appointmentId}`);
  }
  if (result.treatmentId) {
    revalidatePath(`/treatments/${result.treatmentId}`);
  }
  revalidatePath("/");
}

async function auditAiMutation(
  result: AiArtifactMutationAuditMetadata,
  action: "ai.generated" | "ai.approved" | "ai.rejected" | "ai.discarded",
  summary: string,
) {
  await writeAuditLog({
    clinicId: result.clinicId,
    actorMembershipId: result.actorMembershipId,
    entityType: "aiArtifact",
    entityId: result.artifactId,
    action,
    summary,
    metadata: {
      changedFields: ["status"],
      previousStatus: result.previousStatus,
      newStatus: result.newStatus,
      artifactType: result.artifactType,
      requestId: result.requestId,
      patientId: result.patientId ?? undefined,
      appointmentId: result.appointmentId ?? undefined,
      treatmentId: result.treatmentId ?? undefined,
    },
  });
}

export async function requestAiDraftAction(
  _previousState: AiDraftActionState,
  payload: Payload,
) {
  const parsed = requestAiDraftInputSchema.safeParse(requestPayload(payload));

  if (!parsed.success) {
    return requestErrorState;
  }

  let result: AiArtifactMutationAuditMetadata;

  try {
    result = await requestAiDraft(parsed.data);
  } catch {
    return requestErrorState;
  }

  await auditAiMutation(result, "ai.generated", "Generated AI draft.");
  revalidateAiPaths(result);
  redirect(`/ai/${result.artifactId}?status=requested`);
}

export async function approveAiDraftAction(payload: Payload) {
  const parsed = reviewAiArtifactInputSchema
    .omit({ decision: true })
    .safeParse(artifactPayload(payload));

  if (!parsed.success) {
    return reviewErrorState;
  }

  const result = await approveAiArtifact(parsed.data);

  await auditAiMutation(result, "ai.approved", "Approved AI draft.");
  revalidateAiPaths(result);
  redirect(`/ai/${result.artifactId}?status=approved`);
}

export async function rejectAiDraftAction(payload: Payload) {
  const parsed = reviewAiArtifactInputSchema
    .omit({ decision: true })
    .safeParse(artifactPayload(payload));

  if (!parsed.success) {
    return reviewErrorState;
  }

  const result = await rejectAiArtifact(parsed.data);

  await auditAiMutation(result, "ai.rejected", "Rejected AI draft.");
  revalidateAiPaths(result);
  redirect(`/ai/${result.artifactId}?status=rejected`);
}

export async function discardAiDraftAction(payload: Payload) {
  const parsed = reviewAiArtifactInputSchema
    .omit({ decision: true })
    .safeParse(artifactPayload(payload));

  if (!parsed.success) {
    return reviewErrorState;
  }

  const result = await discardAiArtifact(parsed.data);

  await auditAiMutation(result, "ai.discarded", "Discarded AI draft.");
  revalidateAiPaths(result);
  redirect(`/ai/${result.artifactId}?status=discarded`);
}
