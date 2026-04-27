import "server-only";

import { Prisma } from "@prisma/client";

import {
  auditEntityTypes,
  requiredAuditEntityTypes,
  safeAuditMetadataKeys,
  systemAuditEntityTypes,
  type AuditEntityType,
  type SafeAuditMetadataKey,
} from "@/lib/audit/audit-log";
import { requireCapability } from "@/lib/auth/require-capability";
import { prisma } from "@/lib/db/prisma";
import { auditLogListQueryInputSchema } from "@/lib/validations/audit";

export type AuditModuleScope = "required" | "system" | "all";

export type AuditSafeMetadataDetail = {
  key: SafeAuditMetadataKey;
  label: string;
  value: string;
};

export type AuditActorFilterOption = {
  actorMembershipId: string;
  label: string;
};

export type AuditActionFilterOption = {
  action: string;
  label: string;
};

export type AuditEntityTypeFilterOption = {
  entityType: AuditEntityType;
  label: string;
  moduleScope: AuditModuleScope;
};

export type AuditLogListRow = {
  auditLogId: string;
  occurredAt: string;
  entityType: AuditEntityType | string;
  entityLabel: string;
  entityId: string;
  entityHref: string | null;
  action: string;
  actionLabel: string;
  summary: string;
  actorLabel: string;
  safeMetadataDetails: AuditSafeMetadataDetail[];
};

export type AuditLogListResult = {
  auditLogs: AuditLogListRow[];
  actorFilters: AuditActorFilterOption[];
  actionFilters: AuditActionFilterOption[];
  entityTypeFilters: AuditEntityTypeFilterOption[];
  actorMembershipId: string;
  entityType: string;
  action: string;
  entityId: string;
  fromDate: string;
  toDate: string;
  moduleScope: AuditModuleScope;
  resultLimit: 100;
};

const entityLabels = {
  patient: "Patient",
  appointment: "Appointment",
  treatment: "Treatment",
  billingRecord: "Billing record",
  aiArtifact: "AI draft",
  staffMembership: "Staff membership",
  clinicSettings: "Clinic settings",
} as const satisfies Record<AuditEntityType, string>;

const metadataLabels = {
  changedFields: "Changed fields",
  previousRole: "Previous role",
  newRole: "New role",
  previousStatus: "Previous status",
  newStatus: "New status",
  artifactType: "Artifact type",
  patientId: "Patient ID",
  appointmentId: "Appointment ID",
  treatmentId: "Treatment ID",
  correlationId: "Correlation ID",
  requestId: "Request ID",
  workflowId: "Workflow ID",
} as const satisfies Record<SafeAuditMetadataKey, string>;

const actionLabels: Record<string, string> = {
  created: "Created",
  updated: "Updated",
  archived: "Archived",
  "appointment.created": "Appointment created",
  "appointment.updated": "Appointment updated",
  "appointment.rescheduled": "Appointment rescheduled",
  "appointment.cancelled": "Appointment cancelled",
  "appointment.status_changed": "Appointment status changed",
  "treatment.created": "Treatment created",
  "treatment.updated": "Treatment updated",
  "treatment.status_changed": "Treatment status changed",
  "treatment.completed": "Treatment completed",
  "treatment.cancelled": "Treatment cancelled",
  "billing.created": "Billing created",
  "billing.updated": "Billing updated",
  "billing.issued": "Billing issued",
  "billing.payment_updated": "Billing payment updated",
  "billing.paid": "Billing paid",
  "billing.voided": "Billing voided",
  "ai.generated": "AI draft generated",
  "ai.approved": "AI draft approved",
  "ai.rejected": "AI draft rejected",
  "ai.discarded": "AI draft discarded",
  "staff.created": "Staff membership created",
  "staff.updated": "Staff membership updated",
  "clinic_settings.updated": "Clinic settings updated",
};

const entityHrefPrefixes = {
  patient: "/patients",
  appointment: "/appointments",
  treatment: "/treatments",
  billingRecord: "/billing",
  aiArtifact: "/ai",
} as const satisfies Partial<Record<AuditEntityType, string>>;

type LinkedAuditEntityType = keyof typeof entityHrefPrefixes;

const knownAuditEntityTypeSet = new Set<string>(auditEntityTypes);
const requiredAuditEntityTypeSet = new Set<string>(requiredAuditEntityTypes);
const systemAuditEntityTypeSet = new Set<string>(systemAuditEntityTypes);
const safeAuditMetadataKeySet = new Set<string>(safeAuditMetadataKeys);

const safeMetadataValuePattern = /^[A-Za-z0-9._:-]{1,128}$/;
const safeFieldTokenPattern = /^[A-Za-z0-9._-]{1,64}$/;

type AuditLogRecord = Prisma.AuditLogGetPayload<{
  select: typeof auditLogSelect;
}>;

const auditLogSelect = {
  id: true,
  entityType: true,
  entityId: true,
  action: true,
  summary: true,
  metadataJson: true,
  occurredAt: true,
  actorMembership: {
    select: {
      id: true,
      role: true,
      status: true,
      user: {
        select: {
          fullName: true,
        },
      },
    },
  },
} satisfies Prisma.AuditLogSelect;

function toDateInputValue(value: Date | undefined) {
  return value ? value.toISOString().slice(0, 10) : "";
}

function toEntityLabel(entityType: string) {
  if (knownAuditEntityTypeSet.has(entityType)) {
    return entityLabels[entityType as AuditEntityType];
  }

  return entityType;
}

function toActionLabel(action: string) {
  return actionLabels[action] ?? action;
}

function toActorLabel(record: AuditLogRecord) {
  return `${record.actorMembership.user.fullName} (${record.actorMembership.role}, ${record.actorMembership.status})`;
}

function toEntityHref(entityType: string, entityId: string) {
  if (!(entityType in entityHrefPrefixes)) {
    return null;
  }

  const prefix = entityHrefPrefixes[entityType as LinkedAuditEntityType];

  return prefix ? `${prefix}/${encodeURIComponent(entityId)}` : null;
}

function scopeEntityTypes(moduleScope: AuditModuleScope) {
  switch (moduleScope) {
    case "system":
      return [...systemAuditEntityTypes];
    case "all":
      return [...auditEntityTypes];
    case "required":
    default:
      return [...requiredAuditEntityTypes];
  }
}

function metadataRecord(value: Prisma.JsonValue | null) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  return value as Record<string, unknown>;
}

function toSafeMetadataDetails(
  metadataJson: Prisma.JsonValue | null,
): AuditSafeMetadataDetail[] {
  const metadata = metadataRecord(metadataJson);

  if (!metadata) {
    return [];
  }

  return safeAuditMetadataKeys.flatMap<AuditSafeMetadataDetail>((key) => {
    if (!safeAuditMetadataKeySet.has(key) || !(key in metadata)) {
      return [];
    }

    const value = metadata[key];

    if (key === "changedFields") {
      if (!Array.isArray(value)) {
        return [];
      }

      const changedFields = value
        .filter((field): field is string => typeof field === "string")
        .map((field) => field.trim())
        .filter((field) => safeFieldTokenPattern.test(field))
        .slice(0, 25);

      return changedFields.length > 0
        ? [{
            key,
            label: metadataLabels[key],
            value: changedFields.join(", "),
          } satisfies AuditSafeMetadataDetail]
        : [];
    }

    if (typeof value !== "string") {
      return [];
    }

    const tokenValue = value.trim();

    return safeMetadataValuePattern.test(tokenValue)
      ? [{
          key,
          label: metadataLabels[key],
          value: tokenValue,
        } satisfies AuditSafeMetadataDetail]
      : [];
  });
}

function toAuditLogListRow(record: AuditLogRecord): AuditLogListRow {
  return {
    auditLogId: record.id,
    occurredAt: record.occurredAt.toISOString(),
    entityType: record.entityType,
    entityLabel: toEntityLabel(record.entityType),
    entityId: record.entityId,
    entityHref: toEntityHref(record.entityType, record.entityId),
    action: record.action,
    actionLabel: toActionLabel(record.action),
    summary: record.summary,
    actorLabel: toActorLabel(record),
    safeMetadataDetails: toSafeMetadataDetails(record.metadataJson),
  };
}

function entityTypeFilterOptions(): AuditEntityTypeFilterOption[] {
  return auditEntityTypes.map((entityType) => ({
    entityType,
    label: entityLabels[entityType],
    moduleScope: requiredAuditEntityTypeSet.has(entityType)
      ? "required"
      : systemAuditEntityTypeSet.has(entityType)
        ? "system"
        : "all",
  }));
}

function dateRangeWhere(input: {
  fromDate?: Date;
  toDate?: Date;
}): Prisma.AuditLogWhereInput {
  if (!input.fromDate && !input.toDate) {
    return {};
  }

  const range: Prisma.DateTimeFilter = {};

  if (input.fromDate) {
    range.gte = input.fromDate;
  }

  if (input.toDate) {
    const exclusiveEnd = new Date(input.toDate);
    exclusiveEnd.setUTCDate(exclusiveEnd.getUTCDate() + 1);
    range.lt = exclusiveEnd;
  }

  return { occurredAt: range };
}

export async function listAuditLogs(
  input?: unknown,
): Promise<AuditLogListResult> {
  const access = await requireCapability("audit.read");
  const parsed = auditLogListQueryInputSchema.parse(input ?? {});
  const moduleScope = parsed.moduleScope ?? "required";
  const scopedEntityTypes = scopeEntityTypes(moduleScope);
  const entityTypeFilter = parsed.entityType
    ? { entityType: parsed.entityType }
    : { entityType: { in: scopedEntityTypes } };
  const where: Prisma.AuditLogWhereInput = {
    clinicId: access.clinicId,
    actorMembershipId: parsed.actorMembershipId,
    action: parsed.action,
    entityId: parsed.entityId,
    ...entityTypeFilter,
    ...dateRangeWhere({
      fromDate: parsed.fromDate,
      toDate: parsed.toDate,
    }),
  };

  const [auditLogs, actors, actionRecords] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
      take: 100,
      select: auditLogSelect,
    }),
    prisma.staffMembership.findMany({
      where: {
        clinicId: access.clinicId,
        auditLogs: {
          some: {
            clinicId: access.clinicId,
          },
        },
      },
      orderBy: [
        { user: { fullName: "asc" } },
        { role: "asc" },
        { id: "asc" },
      ],
      select: {
        id: true,
        role: true,
        status: true,
        user: {
          select: {
            fullName: true,
          },
        },
      },
    }),
    prisma.auditLog.findMany({
      where: {
        clinicId: access.clinicId,
        entityType: { in: scopedEntityTypes },
      },
      distinct: ["action"],
      orderBy: { action: "asc" },
      select: {
        action: true,
      },
    }),
  ]);

  return {
    auditLogs: auditLogs.map(toAuditLogListRow),
    actorFilters: actors.map((actor) => ({
      actorMembershipId: actor.id,
      label: `${actor.user.fullName} (${actor.role}, ${actor.status})`,
    })),
    actionFilters: actionRecords.map((record) => ({
      action: record.action,
      label: toActionLabel(record.action),
    })),
    entityTypeFilters: entityTypeFilterOptions(),
    actorMembershipId: parsed.actorMembershipId ?? "",
    entityType: parsed.entityType ?? "",
    action: parsed.action ?? "",
    entityId: parsed.entityId ?? "",
    fromDate: toDateInputValue(parsed.fromDate),
    toDate: toDateInputValue(parsed.toDate),
    moduleScope,
    resultLimit: 100,
  };
}
