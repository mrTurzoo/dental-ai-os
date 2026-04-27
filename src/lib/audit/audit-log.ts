import "server-only";

import { z } from "zod";

import { prisma } from "@/lib/db/prisma";

export const requiredAuditEntityTypes = [
  "patient",
  "appointment",
  "treatment",
  "billingRecord",
  "aiArtifact",
] as const;

export const systemAuditEntityTypes = [
  "staffMembership",
  "clinicSettings",
] as const;

export const auditEntityTypes = [
  ...requiredAuditEntityTypes,
  ...systemAuditEntityTypes,
] as const;

export const safeAuditMetadataKeys = [
  "changedFields",
  "previousRole",
  "newRole",
  "previousStatus",
  "newStatus",
  "artifactType",
  "patientId",
  "appointmentId",
  "treatmentId",
  "correlationId",
  "requestId",
  "workflowId",
] as const;

export type RequiredAuditEntityType = (typeof requiredAuditEntityTypes)[number];
export type SystemAuditEntityType = (typeof systemAuditEntityTypes)[number];
export type AuditEntityType = (typeof auditEntityTypes)[number];
export type SafeAuditMetadataKey = (typeof safeAuditMetadataKeys)[number];

const SAFE_METADATA_TOKEN_PATTERN = /^[A-Za-z0-9._:-]{1,64}$/;
const SAFE_CORRELATION_ID_PATTERN = /^[A-Za-z0-9._:-]{1,128}$/;
const SAFE_FIELD_NAME_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;

const auditLogInputSchema = z.strictObject({
  clinicId: z.string().trim().min(1).max(64),
  actorMembershipId: z.string().trim().min(1).max(64),
  entityType: z.string().trim().min(1).max(50),
  entityId: z.string().trim().min(1).max(64),
  action: z.string().trim().min(1).max(50),
  summary: z.string().trim().min(1).max(240),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type AuditMetadata = {
  changedFields?: string[];
  previousRole?: string;
  newRole?: string;
  previousStatus?: string;
  newStatus?: string;
  artifactType?: string;
  patientId?: string;
  appointmentId?: string;
  treatmentId?: string;
  correlationId?: string;
  requestId?: string;
  workflowId?: string;
};

export type WriteAuditLogInput = z.input<typeof auditLogInputSchema>;
export type WriteAuditLogResult = {
  id: string;
};

function sanitizeAuditMetadataValue(
  value: unknown,
  pattern: RegExp,
  maxLength: number,
) {
  if (typeof value !== "string") {
    return undefined;
  }

  const normalizedValue = value.trim();

  if (normalizedValue.length === 0 || normalizedValue.length > maxLength) {
    return undefined;
  }

  return pattern.test(normalizedValue) ? normalizedValue : undefined;
}

function sanitizeChangedFields(value: unknown) {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const changedFields = value
    .filter((field): field is string => typeof field === "string")
    .map((field) => field.trim())
    .filter((field) => SAFE_FIELD_NAME_PATTERN.test(field))
    .slice(0, 25);

  return changedFields.length > 0 ? changedFields : undefined;
}

function sanitizeAuditMetadata(metadata?: Record<string, unknown>) {
  if (!metadata) {
    return undefined;
  }

  const sanitizedMetadata: AuditMetadata = {};

  const changedFields = sanitizeChangedFields(metadata.changedFields);
  if (changedFields) {
    sanitizedMetadata.changedFields = changedFields;
  }

  const previousRole = sanitizeAuditMetadataValue(
    metadata.previousRole,
    SAFE_METADATA_TOKEN_PATTERN,
    64,
  );
  if (previousRole) {
    sanitizedMetadata.previousRole = previousRole;
  }

  const newRole = sanitizeAuditMetadataValue(
    metadata.newRole,
    SAFE_METADATA_TOKEN_PATTERN,
    64,
  );
  if (newRole) {
    sanitizedMetadata.newRole = newRole;
  }

  const previousStatus = sanitizeAuditMetadataValue(
    metadata.previousStatus,
    SAFE_METADATA_TOKEN_PATTERN,
    64,
  );
  if (previousStatus) {
    sanitizedMetadata.previousStatus = previousStatus;
  }

  const newStatus = sanitizeAuditMetadataValue(
    metadata.newStatus,
    SAFE_METADATA_TOKEN_PATTERN,
    64,
  );
  if (newStatus) {
    sanitizedMetadata.newStatus = newStatus;
  }

  const artifactType = sanitizeAuditMetadataValue(
    metadata.artifactType,
    SAFE_METADATA_TOKEN_PATTERN,
    64,
  );
  if (artifactType) {
    sanitizedMetadata.artifactType = artifactType;
  }

  const patientId = sanitizeAuditMetadataValue(
    metadata.patientId,
    SAFE_METADATA_TOKEN_PATTERN,
    64,
  );
  if (patientId) {
    sanitizedMetadata.patientId = patientId;
  }

  const appointmentId = sanitizeAuditMetadataValue(
    metadata.appointmentId,
    SAFE_METADATA_TOKEN_PATTERN,
    64,
  );
  if (appointmentId) {
    sanitizedMetadata.appointmentId = appointmentId;
  }

  const treatmentId = sanitizeAuditMetadataValue(
    metadata.treatmentId,
    SAFE_METADATA_TOKEN_PATTERN,
    64,
  );
  if (treatmentId) {
    sanitizedMetadata.treatmentId = treatmentId;
  }

  const correlationId = sanitizeAuditMetadataValue(
    metadata.correlationId,
    SAFE_CORRELATION_ID_PATTERN,
    128,
  );
  if (correlationId) {
    sanitizedMetadata.correlationId = correlationId;
  }

  const requestId = sanitizeAuditMetadataValue(
    metadata.requestId,
    SAFE_CORRELATION_ID_PATTERN,
    128,
  );
  if (requestId) {
    sanitizedMetadata.requestId = requestId;
  }

  const workflowId = sanitizeAuditMetadataValue(
    metadata.workflowId,
    SAFE_CORRELATION_ID_PATTERN,
    128,
  );
  if (workflowId) {
    sanitizedMetadata.workflowId = workflowId;
  }

  return Object.keys(sanitizedMetadata).length > 0 ? sanitizedMetadata : undefined;
}

export async function writeAuditLog(
  input: WriteAuditLogInput,
): Promise<WriteAuditLogResult> {
  const parsedInput = auditLogInputSchema.parse(input);
  const metadata = sanitizeAuditMetadata(parsedInput.metadata);

  const actorMembership = await prisma.staffMembership.findFirst({
    where: {
      id: parsedInput.actorMembershipId,
      clinicId: parsedInput.clinicId,
    },
    select: {
      id: true,
    },
  });

  if (!actorMembership) {
    throw new Error("Actor membership is not valid for the provided clinic.");
  }

  const auditLog = await prisma.auditLog.create({
    data: {
      clinicId: parsedInput.clinicId,
      actorMembershipId: parsedInput.actorMembershipId,
      entityType: parsedInput.entityType,
      entityId: parsedInput.entityId,
      action: parsedInput.action,
      summary: parsedInput.summary,
      metadataJson: metadata,
    },
    select: {
      id: true,
    },
  });

  return { id: auditLog.id };
}
