import "server-only";

import { z } from "zod";

import { auditEntityTypes } from "@/lib/audit/audit-log";

export const auditModuleScopeValues = ["required", "system", "all"] as const;

const idSchema = z.string().trim().min(1).max(64);
const actionSchema = z.string().trim().min(1).max(64);
const auditEntityTypeSchema = z.enum(auditEntityTypes);
const auditModuleScopeSchema = z.enum(auditModuleScopeValues);

const emptyStringToUndefined = (value: unknown) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length === 0 ? undefined : trimmedValue;
};

const optionalIdSchema = z.preprocess(emptyStringToUndefined, idSchema.optional());
const optionalActionSchema = z.preprocess(
  emptyStringToUndefined,
  actionSchema.optional(),
);
const optionalAuditEntityTypeSchema = z.preprocess(
  emptyStringToUndefined,
  auditEntityTypeSchema.optional(),
);
const optionalDateSchema = z.preprocess(
  emptyStringToUndefined,
  z.coerce.date().optional(),
);
const optionalAuditModuleScopeSchema = z.preprocess(
  emptyStringToUndefined,
  auditModuleScopeSchema.optional(),
);

export const auditLogListQueryInputSchema = z.strictObject({
  actorMembershipId: optionalIdSchema,
  entityType: optionalAuditEntityTypeSchema,
  action: optionalActionSchema,
  entityId: optionalIdSchema,
  fromDate: optionalDateSchema,
  toDate: optionalDateSchema,
  moduleScope: optionalAuditModuleScopeSchema,
});

export type AuditLogListQueryInput = z.infer<
  typeof auditLogListQueryInputSchema
>;
