import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const root = process.cwd();

const files = {
  schema: "prisma/schema.prisma",
  capabilities: "src/lib/auth/capabilities.ts",
  auditWriter: "src/lib/audit/audit-log.ts",
  auditLogs: "src/lib/audit/audit-logs.ts",
  validation: "src/lib/validations/audit.ts",
  auditPage: "src/app/audit/page.tsx",
  patientActions: "src/app/patients/actions.ts",
  appointmentActions: "src/app/appointments/actions.ts",
  treatmentActions: "src/app/treatments/actions.ts",
  billingActions: "src/app/billing/actions.ts",
  aiActions: "src/app/ai/actions.ts",
  dashboard: "src/lib/dashboard/dashboard-overview.ts",
};

function readProjectFile(relativePath) {
  return readFileSync(path.join(root, relativePath), "utf8");
}

const contents = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    readProjectFile(relativePath),
  ]),
);

function literal(value) {
  return new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
}

function roleBlock(role) {
  const match = new RegExp(`${role}:\\s*Object\\.freeze\\(\\[([\\s\\S]*?)\\]\\s*as const`).exec(
    contents.capabilities,
  );

  return match ? match[1] : "";
}

const auditReadText = [contents.auditLogs, contents.auditPage].join("\n");
const verifierText = readFileSync(new URL(import.meta.url), "utf8");

const requiredChecks = [
  ["Prisma AuditLog model", contents.schema, /model AuditLog\s*\{/],
  ["AuditLog clinicId", contents.schema, /\bclinicId\s+String\b/],
  ["AuditLog actorMembershipId", contents.schema, /\bactorMembershipId\s+String\b/],
  ["AuditLog entityType", contents.schema, /\bentityType\s+String\b/],
  ["AuditLog entityId", contents.schema, /\bentityId\s+String\b/],
  ["AuditLog action", contents.schema, /\baction\s+String\b/],
  ["AuditLog summary", contents.schema, /\bsummary\s+String\b/],
  ["AuditLog metadataJson", contents.schema, /\bmetadataJson\s+Json\?/],
  ["AuditLog occurredAt", contents.schema, /\boccurredAt\s+DateTime\b/],
  [
    "AuditLog clinic/occurredAt index",
    contents.schema,
    /@@index\(\[clinicId,\s*occurredAt\]\)/,
  ],
  [
    "AuditLog clinic/actor index",
    contents.schema,
    /@@index\(\[clinicId,\s*actorMembershipId\]\)/,
  ],
  [
    "AuditLog clinic/entityType index",
    contents.schema,
    /@@index\(\[clinicId,\s*entityType\]\)/,
  ],
  [
    "AuditLog clinic/action index",
    contents.schema,
    /@@index\(\[clinicId,\s*action\]\)/,
  ],
  ["audit.read capability definition", contents.capabilities, literal('"audit.read"')],
  [
    "CLINIC_OWNER receives all capabilities",
    contents.capabilities,
    /CLINIC_OWNER:\s*capabilities/,
  ],
  ["writeAuditLog writer", contents.auditWriter, /\bwriteAuditLog\b/],
  ["Audit writer is server-only", contents.auditWriter, /^import "server-only";/m],
  [
    "Audit writer validates actor membership by clinic",
    contents.auditWriter,
    /prisma\.staffMembership\.findFirst\([\s\S]*where:\s*\{[\s\S]*id:\s*parsedInput\.actorMembershipId,[\s\S]*clinicId:\s*parsedInput\.clinicId/,
  ],
  [
    "Audit writer exposes safeAuditMetadataKeys",
    contents.auditWriter,
    /\bsafeAuditMetadataKeys\b/,
  ],
  [
    "Required audit entity type patient",
    contents.auditWriter,
    literal('"patient"'),
  ],
  [
    "Required audit entity type appointment",
    contents.auditWriter,
    literal('"appointment"'),
  ],
  [
    "Required audit entity type treatment",
    contents.auditWriter,
    literal('"treatment"'),
  ],
  [
    "Required audit entity type billingRecord",
    contents.auditWriter,
    literal('"billingRecord"'),
  ],
  [
    "Required audit entity type aiArtifact",
    contents.auditWriter,
    literal('"aiArtifact"'),
  ],
  [
    "Patient audit entity type",
    contents.patientActions,
    /entityType:\s*"patient"/,
  ],
  ["patient created audit action", contents.patientActions, literal('action: "created"')],
  ["patient updated audit action", contents.patientActions, literal('action: "updated"')],
  ["patient archived audit action", contents.patientActions, literal('action: "archived"')],
  [
    "Appointment audit entity type",
    contents.appointmentActions,
    /entityType:\s*"appointment"/,
  ],
  [
    "appointment.created audit action",
    contents.appointmentActions,
    literal('"appointment.created"'),
  ],
  [
    "appointment.updated audit action",
    contents.appointmentActions,
    literal('"appointment.updated"'),
  ],
  [
    "appointment.rescheduled audit action",
    contents.appointmentActions,
    literal('"appointment.rescheduled"'),
  ],
  [
    "appointment.cancelled audit action",
    contents.appointmentActions,
    literal('"appointment.cancelled"'),
  ],
  [
    "appointment.status_changed audit action",
    contents.appointmentActions,
    literal('"appointment.status_changed"'),
  ],
  [
    "Treatment audit entity type",
    contents.treatmentActions,
    /entityType:\s*"treatment"/,
  ],
  [
    "treatment.created audit action",
    contents.treatmentActions,
    literal('"treatment.created"'),
  ],
  [
    "treatment.updated audit action",
    contents.treatmentActions,
    literal('"treatment.updated"'),
  ],
  [
    "treatment.status_changed audit action",
    contents.treatmentActions,
    literal('"treatment.status_changed"'),
  ],
  [
    "treatment.completed audit action",
    contents.treatmentActions,
    literal('"treatment.completed"'),
  ],
  [
    "treatment.cancelled audit action",
    contents.treatmentActions,
    literal('"treatment.cancelled"'),
  ],
  [
    "Billing audit entity type",
    contents.billingActions,
    /entityType:\s*"billingRecord"/,
  ],
  [
    "billing.created audit action",
    contents.billingActions,
    literal('"billing.created"'),
  ],
  [
    "billing.updated audit action",
    contents.billingActions,
    literal('"billing.updated"'),
  ],
  [
    "billing.issued audit action",
    contents.billingActions,
    literal('"billing.issued"'),
  ],
  [
    "billing.payment_updated audit action",
    contents.billingActions,
    literal('"billing.payment_updated"'),
  ],
  ["billing.paid audit action", contents.billingActions, literal('"billing.paid"')],
  [
    "billing.voided audit action",
    contents.billingActions,
    literal('"billing.voided"'),
  ],
  ["AI audit entity type", contents.aiActions, /entityType:\s*"aiArtifact"/],
  ["ai.generated audit action", contents.aiActions, literal('"ai.generated"')],
  ["ai.approved audit action", contents.aiActions, literal('"ai.approved"')],
  ["ai.rejected audit action", contents.aiActions, literal('"ai.rejected"')],
  ["ai.discarded audit action", contents.aiActions, literal('"ai.discarded"')],
  [
    "Audit query validation schema",
    contents.validation,
    /\bauditLogListQueryInputSchema\b/,
  ],
  ["Audit query actor filter", contents.validation, /\bactorMembershipId\b/],
  ["Audit query entity type filter", contents.validation, /\bentityType\b/],
  ["Audit query action filter", contents.validation, /\baction\b/],
  ["Audit query entity ID filter", contents.validation, /\bentityId\b/],
  ["Audit query from date filter", contents.validation, /\bfromDate\b/],
  ["Audit query to date filter", contents.validation, /\btoDate\b/],
  ["Audit query module scope filter", contents.validation, /\bmoduleScope\b/],
  ["listAuditLogs DAL", contents.auditLogs, /\blistAuditLogs\b/],
  [
    "Audit DAL capability guard",
    contents.auditLogs,
    /requireCapability\("audit\.read"\)/,
  ],
  [
    "Audit DAL row clinic scope",
    contents.auditLogs,
    /clinicId:\s*access\.clinicId/,
  ],
  ["Audit DAL bounded rows", contents.auditLogs, /take:\s*100/],
  ["Audit DAL newest first", contents.auditLogs, /occurredAt:\s*"desc"/],
  ["Audit DAL actor filter options", contents.auditLogs, /\bactorFilters\b/],
  ["Audit DAL action filter options", contents.auditLogs, /\bactionFilters\b/],
  [
    "Audit DAL safe metadata DTO mapping",
    contents.auditLogs,
    /\bsafeMetadataDetails\b/,
  ],
  [
    "Audit page imports listAuditLogs",
    contents.auditPage,
    /\blistAuditLogs\b/,
  ],
  ["Audit page accepts searchParams", contents.auditPage, /\bsearchParams\b/],
  ["Audit page actor filter UI", contents.auditPage, /Actor/],
  ["Audit page module scope UI", contents.auditPage, /Module scope/],
  ["Audit page module/entity UI", contents.auditPage, /Module\/entity/],
  ["Audit page action UI", contents.auditPage, /Action/],
  ["Audit page entity ID UI", contents.auditPage, /Entity ID/],
  ["Audit page from date UI", contents.auditPage, /From date/],
  ["Audit page to date UI", contents.auditPage, /To date/],
  ["Audit page safe metadata details UI", contents.auditPage, /Safe metadata/],
  ["Dashboard audit route", contents.dashboard, literal('"/audit"')],
  [
    "Dashboard audit capability",
    contents.dashboard,
    /capability:\s*"audit\.read"/,
  ],
  ["Dashboard audit readiness available", contents.dashboard, /audit[\s\S]*status:\s*"available"/],
  ["Verifier uses node:fs", verifierText, /from "node:fs"/],
  ["Verifier uses node:path", verifierText, /from "node:path"/],
  ["Verifier uses node:process", verifierText, /from "node:process"/],
];

const forbiddenChecks = [
  ...["DENTIST", "RECEPTIONIST", "DENTAL_ASSISTANT", "BILLING_ADMIN"].map(
    (role) => [`${role} audit.read capability`, roleBlock(role), /"audit\.read"/],
  ),
  [
    "Raw JSON.stringify audit metadata display",
    auditReadText,
    /JSON\.stringify\(record\.metadataJson\)/,
  ],
  [
    "Raw metadataJson DTO exposure",
    auditReadText,
    /metadataJson:\s*record\.metadataJson/,
  ],
  [
    "Arbitrary metadata Object.entries display",
    auditReadText,
    /Object\.entries\(record\.metadataJson\)/,
  ],
  [
    "Arbitrary metadata JSON dump marker",
    auditReadText,
    /\braw(?:Json|JSON)\b|arbitrary JSON/i,
  ],
  ...[
    "patientName",
    "appointmentReason",
    "treatmentNotes",
    "lineItems",
    "totalAmount",
    "amountPaid",
    "balanceDue",
    "prompt",
    "outputText",
    "providerPayload",
  ].map((marker) => [
    `Sensitive audit read display marker: ${marker}`,
    auditReadText,
    new RegExp(`\\b${marker}\\b`),
  ]),
  ["Raw before snapshot marker", auditReadText, /\bbefore\s*:/],
  ["Raw after snapshot marker", auditReadText, /\bafter\s*:/],
  ["Audit page Server Action marker", auditReadText, /^\s*"use server";/m],
  ["Audit read path writes audit logs", auditReadText, /\bwriteAuditLog\(/],
  [
    "Audit log update mutation",
    auditReadText,
    /prisma\.auditLog\.update\b/,
  ],
  [
    "Audit log delete mutation",
    auditReadText,
    /prisma\.auditLog\.delete\b/,
  ],
  ["Audit export action marker", auditReadText, /\bexportAudit\b/],
  ["Audit export UI marker", auditReadText, /\bExport\b/],
  ["Audit CSV scope marker", auditReadText, /\bCSV\b/],
  ["Audit PDF scope marker", auditReadText, /\bPDF\b/],
  ["Audit SIEM scope marker", auditReadText, /\bSIEM\b/],
  ["Audit webhook scope marker", auditReadText, /\bwebhook\b/i],
  ["Audit retention scope marker", auditReadText, /\bretention\b/i],
  ["Audit analytics scope marker", auditReadText, /\banalytics\b/i],
  ["Audit chart scope marker", auditReadText, /\bchart\b/i],
  ["Audit reconstruction scope marker", auditReadText, /\breconstruct\b/i],
  [
    "Verifier external imports",
    verifierText,
    /^import\s+.*from\s+["'](?!node:fs["']|node:path["']|node:process["']).+/m,
  ],
];

const failures = [];

for (const [label, text, pattern] of requiredChecks) {
  if (!pattern.test(text)) {
    failures.push(`Missing required pattern: ${label}`);
  }
}

for (const [label, text, pattern] of forbiddenChecks) {
  if (pattern.test(text)) {
    failures.push(`Forbidden pattern present: ${label}`);
  }
}

if (!/writeAuditLog[\s\S]*entityType:\s*"patient"/.test(contents.patientActions)) {
  failures.push("Missing patient writeAuditLog call with patient entity type");
}

if (!/writeAuditLog[\s\S]*entityType:\s*"appointment"/.test(contents.appointmentActions)) {
  failures.push("Missing appointment writeAuditLog call with appointment entity type");
}

if (!/writeAuditLog[\s\S]*entityType:\s*"treatment"/.test(contents.treatmentActions)) {
  failures.push("Missing treatment writeAuditLog call with treatment entity type");
}

if (!/writeAuditLog[\s\S]*entityType:\s*"billingRecord"/.test(contents.billingActions)) {
  failures.push("Missing billing writeAuditLog call with billingRecord entity type");
}

if (!/writeAuditLog[\s\S]*entityType:\s*"aiArtifact"/.test(contents.aiActions)) {
  failures.push("Missing AI writeAuditLog call with aiArtifact entity type");
}

if (failures.length > 0) {
  for (const failure of failures) {
    console.error(failure);
  }
  process.exitCode = 1;
} else {
  console.log("Phase 9 audit static verification passed.");
}
