import "server-only";

import {
  AiArtifactStatus,
  AiArtifactType,
  AppointmentStatus,
  PatientStatus,
  type Prisma,
  TreatmentStatus,
} from "@prisma/client";

import {
  getCurrentClinicContext,
  type CurrentClinicContext,
} from "@/lib/auth/current-clinic";
import {
  hasCapability,
  type StaffRole,
} from "@/lib/auth/capabilities";
import { requireCapability } from "@/lib/auth/require-capability";
import { assertCanReviewAiArtifact } from "@/lib/ai/lifecycle";
import { buildAiDraftContext } from "@/lib/ai/context";
import {
  AI_DRAFT_SAFETY_INSTRUCTIONS,
  buildAiDraftPrompt,
  getAiArtifactTypeLabel,
} from "@/lib/ai/prompt-templates";
import { generateAiDraft } from "@/lib/ai/provider";
import { prisma } from "@/lib/db/prisma";
import {
  aiArtifactListQueryInputSchema,
  requestAiDraftInputSchema,
  reviewAiArtifactInputSchema,
} from "@/lib/validations/ai";

const aiAccessError =
  "Unable to access the requested AI draft for the current clinic.";

type AiReadAccess = CurrentClinicContext & {
  canRequestAi: boolean;
  canReviewAi: boolean;
  canReadTreatments: boolean;
};

export type AiArtifactSafeContext = {
  patientId: string | null;
  appointmentId: string | null;
  treatmentId: string | null;
  label: string;
};

export type AiArtifactListItem = {
  artifactId: string;
  artifactType: AiArtifactType;
  artifactTypeLabel: string;
  status: AiArtifactStatus;
  statusLabel: string;
  inputSummary: string;
  context: AiArtifactSafeContext;
  requestedBy: string;
  reviewedBy: string | null;
  createdAt: string;
  updatedAt: string;
  reviewedAt: string | null;
  href: string;
  canReview: boolean;
};

export type AiArtifactDetail = AiArtifactListItem & {
  sanitizedPromptSnapshot: string;
  outputText: string;
  reviewDecision: string | null;
  canApprove: boolean;
  canReject: boolean;
  canDiscard: boolean;
};

export type AiDraftRequestOptions = {
  canRequest: true;
  patients: Array<{
    patientId: string;
    label: string;
    previewLabel: string;
  }>;
  appointments: Array<{
    appointmentId: string;
    patientId: string;
    label: string;
    previewLabel: string;
  }>;
  treatments: Array<{
    treatmentId: string;
    patientId: string;
    appointmentId: string | null;
    label: string;
    previewLabel: string;
  }>;
};

export type AiContextArtifactPanel = {
  canRequest: boolean;
  canReview: boolean;
  requestHref: string | null;
  artifacts: AiArtifactListItem[];
};

export type AiArtifactMutationAuditMetadata = {
  clinicId: string;
  actorMembershipId: string;
  artifactId: string;
  artifactType: AiArtifactType;
  previousStatus?: AiArtifactStatus;
  newStatus: AiArtifactStatus;
  requestId?: string;
  patientId: string | null;
  appointmentId: string | null;
  treatmentId: string | null;
};

const aiArtifactSelect = {
  id: true,
  artifactType: true,
  status: true,
  inputSummary: true,
  sanitizedPromptSnapshot: true,
  outputText: true,
  reviewDecision: true,
  patientId: true,
  appointmentId: true,
  treatmentId: true,
  createdAt: true,
  updatedAt: true,
  reviewedAt: true,
  requestedByMembership: {
    select: {
      id: true,
      user: {
        select: {
          fullName: true,
        },
      },
    },
  },
  reviewedByMembership: {
    select: {
      id: true,
      user: {
        select: {
          fullName: true,
        },
      },
    },
  },
} satisfies Prisma.AiArtifactSelect;

type AiArtifactRecord = Prisma.AiArtifactGetPayload<{
  select: typeof aiArtifactSelect;
}>;

function toIsoDateTime(value: Date) {
  return value.toISOString();
}

function toNullableIsoDateTime(value: Date | null) {
  return value ? toIsoDateTime(value) : null;
}

function statusLabel(status: AiArtifactStatus) {
  switch (status) {
    case AiArtifactStatus.GENERATED:
      return "Generated";
    case AiArtifactStatus.APPROVED:
      return "Approved";
    case AiArtifactStatus.REJECTED:
      return "Rejected";
    case AiArtifactStatus.DISCARDED:
      return "Discarded";
  }
}

function linkedContextLabel(record: {
  patientId: string | null;
  appointmentId: string | null;
  treatmentId: string | null;
}) {
  if (record.treatmentId) {
    return "treatment context";
  }

  if (record.appointmentId) {
    return "appointment context";
  }

  if (record.patientId) {
    return "patient context";
  }

  return "no linked context";
}

function shortId(value: string) {
  return value.slice(0, 8);
}

function patientContextLabel(status: PatientStatus) {
  return status === PatientStatus.ACTIVE
    ? "active demo patient"
    : "archived demo patient";
}

function appointmentContextLabel(status: AppointmentStatus) {
  switch (status) {
    case AppointmentStatus.COMPLETED:
      return "completed appointment context";
    case AppointmentStatus.CANCELLED:
    case AppointmentStatus.NO_SHOW:
      return "closed appointment context";
    case AppointmentStatus.CHECKED_IN:
      return "in-progress appointment context";
    case AppointmentStatus.CONFIRMED:
    case AppointmentStatus.SCHEDULED:
      return "upcoming appointment context";
  }
}

function treatmentContextLabel(status: TreatmentStatus) {
  switch (status) {
    case TreatmentStatus.COMPLETED:
      return "completed treatment context";
    case TreatmentStatus.CANCELLED:
      return "closed treatment context";
    case TreatmentStatus.IN_PROGRESS:
      return "in-progress treatment context";
    case TreatmentStatus.PLANNED:
      return "planned treatment context";
  }
}

function toSafeContext(record: AiArtifactRecord): AiArtifactSafeContext {
  return {
    patientId: record.patientId,
    appointmentId: record.appointmentId,
    treatmentId: record.treatmentId,
    label: linkedContextLabel(record),
  };
}

function normalizeOutputText(outputText: string) {
  const normalized = outputText.trim();

  if (!normalized) {
    throw new Error(
      "AI draft could not be generated. No unsafe prompt or provider payload was stored.",
    );
  }

  return normalized.slice(0, 6000);
}

function canReviewRecord(access: AiReadAccess, record: AiArtifactRecord) {
  return access.canReviewAi && record.status === AiArtifactStatus.GENERATED;
}

function toListItem(
  access: AiReadAccess,
  record: AiArtifactRecord,
): AiArtifactListItem {
  return {
    artifactId: record.id,
    artifactType: record.artifactType,
    artifactTypeLabel: getAiArtifactTypeLabel(record.artifactType),
    status: record.status,
    statusLabel: statusLabel(record.status),
    inputSummary: record.inputSummary,
    context: toSafeContext(record),
    requestedBy: record.requestedByMembership.user.fullName,
    reviewedBy: record.reviewedByMembership?.user.fullName ?? null,
    createdAt: toIsoDateTime(record.createdAt),
    updatedAt: toIsoDateTime(record.updatedAt),
    reviewedAt: toNullableIsoDateTime(record.reviewedAt),
    href: `/ai/${record.id}`,
    canReview: canReviewRecord(access, record),
  };
}

function toDetail(access: AiReadAccess, record: AiArtifactRecord): AiArtifactDetail {
  const listItem = toListItem(access, record);

  return {
    ...listItem,
    sanitizedPromptSnapshot: record.sanitizedPromptSnapshot,
    outputText: record.outputText,
    reviewDecision: record.reviewDecision,
    canApprove: listItem.canReview,
    canReject: listItem.canReview,
    canDiscard: listItem.canReview,
  };
}

async function requireAiReadAccess(): Promise<AiReadAccess> {
  const access = await getCurrentClinicContext().catch(() => {
    throw new Error(aiAccessError);
  });
  const role = access.role as StaffRole;
  const canRequestAi = hasCapability(role, "ai.request");
  const canReviewAi = hasCapability(role, "ai.review");
  const canReadTreatments = hasCapability(role, "treatments.read");

  if (!canRequestAi && !canReviewAi) {
    throw new Error(aiAccessError);
  }

  return {
    ...access,
    canRequestAi,
    canReviewAi,
    canReadTreatments,
  };
}

function contextTypeWhere(
  contextType: "NONE" | "PATIENT" | "APPOINTMENT" | "TREATMENT" | undefined,
): Prisma.AiArtifactWhereInput {
  switch (contextType) {
    case "NONE":
      return {
        patientId: null,
        appointmentId: null,
        treatmentId: null,
      };
    case "PATIENT":
      return {
        patientId: { not: null },
        appointmentId: null,
        treatmentId: null,
      };
    case "APPOINTMENT":
      return {
        appointmentId: { not: null },
        treatmentId: null,
      };
    case "TREATMENT":
      return {
        treatmentId: { not: null },
      };
    case undefined:
      return {};
  }
}

function parseArtifactId(artifactId: string) {
  const normalized = artifactId.trim();

  if (!normalized || normalized.length > 64) {
    throw new Error(aiAccessError);
  }

  return normalized;
}

function reviewInput(input: unknown, decision: "APPROVE" | "REJECT" | "DISCARD") {
  const payload =
    input && typeof input === "object"
      ? { ...(input as Record<string, unknown>), decision }
      : { decision };

  return reviewAiArtifactInputSchema.parse(payload);
}

export async function listAiArtifacts(input?: unknown): Promise<{
  artifacts: AiArtifactListItem[];
  requesterFilters: Array<{ staffMembershipId: string; label: string }>;
  status: AiArtifactStatus | "";
  artifactType: AiArtifactType | "";
  contextType: "NONE" | "PATIENT" | "APPOINTMENT" | "TREATMENT" | "";
  requesterMembershipId: string;
  canRequest: boolean;
  canReview: boolean;
}> {
  const access = await requireAiReadAccess();
  const parsed = aiArtifactListQueryInputSchema.parse(input ?? {});
  const treatmentVisibilityFilter: Prisma.AiArtifactWhereInput =
    access.canReadTreatments ? {} : { treatmentId: null };
  const where = {
    clinicId: access.clinicId,
    status: parsed.status,
    artifactType: parsed.artifactType,
    requestedByMembershipId: parsed.requesterMembershipId,
    ...contextTypeWhere(parsed.contextType),
    ...treatmentVisibilityFilter,
  } satisfies Prisma.AiArtifactWhereInput;
  const [artifacts, requesterRecords] = await Promise.all([
    prisma.aiArtifact.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
      take: 50,
      select: aiArtifactSelect,
    }),
    prisma.aiArtifact.findMany({
      where: { clinicId: access.clinicId, ...treatmentVisibilityFilter },
      distinct: ["requestedByMembershipId"],
      orderBy: { requestedByMembershipId: "asc" },
      select: {
        requestedByMembershipId: true,
        requestedByMembership: {
          select: {
            user: {
              select: {
                fullName: true,
              },
            },
          },
        },
      },
    }),
  ]);

  return {
    artifacts: artifacts.map((artifact) => toListItem(access, artifact)),
    requesterFilters: requesterRecords
      .map((record) => ({
        staffMembershipId: record.requestedByMembershipId,
        label: record.requestedByMembership.user.fullName,
      }))
      .sort((first, second) => first.label.localeCompare(second.label)),
    status: parsed.status ?? "",
    artifactType: parsed.artifactType ?? "",
    contextType: parsed.contextType ?? "",
    requesterMembershipId: parsed.requesterMembershipId ?? "",
    canRequest: access.canRequestAi,
    canReview: access.canReviewAi,
  };
}

export async function getAiDraftRequestOptions(): Promise<AiDraftRequestOptions> {
  const access = await requireCapability("ai.request");
  const canReadTreatments = hasCapability(
    access.role as StaffRole,
    "treatments.read",
  );
  const [patients, appointments, treatments] = await Promise.all([
    prisma.patient.findMany({
      where: {
        clinicId: access.clinicId,
      },
      orderBy: [{ updatedAt: "desc" }],
      take: 50,
      select: {
        id: true,
        status: true,
      },
    }),
    prisma.appointment.findMany({
      where: {
        clinicId: access.clinicId,
      },
      orderBy: [{ scheduledStartAt: "desc" }],
      take: 50,
      select: {
        id: true,
        patientId: true,
        status: true,
      },
    }),
    canReadTreatments
      ? prisma.treatment.findMany({
          where: {
            clinicId: access.clinicId,
          },
          orderBy: [{ updatedAt: "desc" }],
          take: 50,
          select: {
            id: true,
            patientId: true,
            appointmentId: true,
            status: true,
          },
        })
      : Promise.resolve([]),
  ]);

  return {
    canRequest: true,
    patients: patients.map((patient) => {
      const previewLabel = patientContextLabel(patient.status);

      return {
        patientId: patient.id,
        label: `Patient ${shortId(patient.id)} - ${previewLabel}`,
        previewLabel,
      };
    }),
    appointments: appointments.map((appointment) => {
      const previewLabel = appointmentContextLabel(appointment.status);

      return {
        appointmentId: appointment.id,
        patientId: appointment.patientId,
        label: `Appointment ${shortId(appointment.id)} - ${previewLabel}`,
        previewLabel,
      };
    }),
    treatments: treatments.map((treatment) => {
      const previewLabel = treatmentContextLabel(treatment.status);

      return {
        treatmentId: treatment.id,
        patientId: treatment.patientId,
        appointmentId: treatment.appointmentId,
        label: `Treatment ${shortId(treatment.id)} - ${previewLabel}`,
        previewLabel,
      };
    }),
  };
}

export async function getAiArtifactDetail(
  artifactId: string,
): Promise<AiArtifactDetail> {
  const access = await requireAiReadAccess();
  const artifact = await prisma.aiArtifact.findFirst({
    where: {
      id: parseArtifactId(artifactId),
      clinicId: access.clinicId,
    },
    select: aiArtifactSelect,
  });

  if (!artifact) {
    throw new Error(aiAccessError);
  }

  if (artifact.treatmentId && !access.canReadTreatments) {
    throw new Error(aiAccessError);
  }

  return toDetail(access, artifact);
}

export async function getAiArtifactsForContext(input: {
  patientId?: string;
  appointmentId?: string;
  treatmentId?: string;
}): Promise<AiContextArtifactPanel | null> {
  const access = await requireAiReadAccess().catch(() => null);

  if (!access) {
    return null;
  }

  let requestHref: string | null = access.canRequestAi ? "/ai/new" : null;
  let where: Prisma.AiArtifactWhereInput = { clinicId: access.clinicId };

  if (input.treatmentId) {
    if (!access.canReadTreatments) {
      return null;
    }

    const treatment = await prisma.treatment.findFirst({
      where: { id: input.treatmentId, clinicId: access.clinicId },
      select: { id: true },
    });

    if (!treatment) {
      return null;
    }

    where = { ...where, treatmentId: treatment.id };
    requestHref = access.canRequestAi
      ? `/ai/new?treatmentId=${encodeURIComponent(treatment.id)}`
      : null;
  } else if (input.appointmentId) {
    const appointment = await prisma.appointment.findFirst({
      where: { id: input.appointmentId, clinicId: access.clinicId },
      select: { id: true },
    });

    if (!appointment) {
      return null;
    }

    where = { ...where, appointmentId: appointment.id };
    if (!access.canReadTreatments) {
      where = { ...where, treatmentId: null };
    }
    requestHref = access.canRequestAi
      ? `/ai/new?appointmentId=${encodeURIComponent(appointment.id)}`
      : null;
  } else if (input.patientId) {
    const patient = await prisma.patient.findFirst({
      where: { id: input.patientId, clinicId: access.clinicId },
      select: { id: true },
    });

    if (!patient) {
      return null;
    }

    where = { ...where, patientId: patient.id };
    if (!access.canReadTreatments) {
      where = { ...where, treatmentId: null };
    }
    requestHref = access.canRequestAi
      ? `/ai/new?patientId=${encodeURIComponent(patient.id)}`
      : null;
  } else {
    return null;
  }

  const artifacts = await prisma.aiArtifact.findMany({
    where,
    orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
    take: 5,
    select: aiArtifactSelect,
  });

  return {
    canRequest: access.canRequestAi,
    canReview: access.canReviewAi,
    requestHref,
    artifacts: artifacts.map((artifact) => toListItem(access, artifact)),
  };
}

export async function requestAiDraft(
  input: unknown,
): Promise<AiArtifactMutationAuditMetadata> {
  const access = await requireCapability("ai.request");
  const parsed = requestAiDraftInputSchema.parse(input);

  if (
    parsed.treatmentId &&
    !hasCapability(access.role as StaffRole, "treatments.read")
  ) {
    throw new Error(aiAccessError);
  }

  const draftContext = await buildAiDraftContext({
    clinicId: access.clinicId,
    artifactType: parsed.artifactType,
    patientId: parsed.patientId,
    appointmentId: parsed.appointmentId,
    treatmentId: parsed.treatmentId,
    purpose: parsed.purpose,
  });
  const prompt = buildAiDraftPrompt({
    artifactType: parsed.artifactType,
    contextBlocks: draftContext.contextBlocks,
    purpose: parsed.purpose,
  });
  const providerResult = await generateAiDraft({
    instructions: AI_DRAFT_SAFETY_INSTRUCTIONS,
    prompt,
    artifactType: parsed.artifactType,
  });
  const artifact = await prisma.aiArtifact.create({
    data: {
      clinicId: access.clinicId,
      patientId: draftContext.linkedEntityIds.patientId,
      appointmentId: draftContext.linkedEntityIds.appointmentId,
      treatmentId: draftContext.linkedEntityIds.treatmentId,
      requestedByMembershipId: access.membershipId,
      artifactType: parsed.artifactType,
      inputSummary: draftContext.inputSummary,
      sanitizedPromptSnapshot: draftContext.sanitizedPromptSnapshot,
      outputText: normalizeOutputText(providerResult.outputText),
      status: AiArtifactStatus.GENERATED,
    },
    select: {
      id: true,
      artifactType: true,
      patientId: true,
      appointmentId: true,
      treatmentId: true,
      status: true,
    },
  });

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.membershipId,
    artifactId: artifact.id,
    artifactType: artifact.artifactType,
    newStatus: artifact.status,
    requestId: providerResult.requestId,
    patientId: artifact.patientId,
    appointmentId: artifact.appointmentId,
    treatmentId: artifact.treatmentId,
  };
}

async function reviewAiArtifact(input: {
  artifactId: string;
  decision: "APPROVE" | "REJECT" | "DISCARD";
  reviewedOutputText?: string;
  reviewReason?: string;
}): Promise<AiArtifactMutationAuditMetadata> {
  const access = await requireCapability("ai.review");
  const currentArtifact = await prisma.aiArtifact.findFirst({
    where: {
      id: input.artifactId,
      clinicId: access.clinicId,
    },
    select: {
      id: true,
      artifactType: true,
      patientId: true,
      appointmentId: true,
      treatmentId: true,
      status: true,
    },
  });

  if (!currentArtifact) {
    throw new Error(aiAccessError);
  }

  assertCanReviewAiArtifact(currentArtifact.status);

  const newStatus =
    input.decision === "APPROVE"
      ? AiArtifactStatus.APPROVED
      : input.decision === "REJECT"
        ? AiArtifactStatus.REJECTED
        : AiArtifactStatus.DISCARDED;
  const changedFields: Prisma.AiArtifactUpdateInput = {
    status: newStatus,
    reviewedByMembership: {
      connect: {
        id: access.membershipId,
      },
    },
    reviewedAt: new Date(),
    reviewDecision: input.decision,
  };

  if (input.decision === "APPROVE" && input.reviewedOutputText?.trim()) {
    changedFields.outputText = normalizeOutputText(input.reviewedOutputText);
  }

  await prisma.aiArtifact.update({
    where: { id: currentArtifact.id },
    data: changedFields,
    select: { id: true },
  });

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.membershipId,
    artifactId: currentArtifact.id,
    artifactType: currentArtifact.artifactType,
    previousStatus: currentArtifact.status,
    newStatus,
    patientId: currentArtifact.patientId,
    appointmentId: currentArtifact.appointmentId,
    treatmentId: currentArtifact.treatmentId,
  };
}

export async function approveAiArtifact(
  input: unknown,
): Promise<AiArtifactMutationAuditMetadata> {
  return reviewAiArtifact(reviewInput(input, "APPROVE"));
}

export async function rejectAiArtifact(
  input: unknown,
): Promise<AiArtifactMutationAuditMetadata> {
  return reviewAiArtifact(reviewInput(input, "REJECT"));
}

export async function discardAiArtifact(
  input: unknown,
): Promise<AiArtifactMutationAuditMetadata> {
  return reviewAiArtifact(reviewInput(input, "DISCARD"));
}
