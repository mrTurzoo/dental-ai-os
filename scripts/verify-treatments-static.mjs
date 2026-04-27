import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const root = process.cwd();

const files = {
  schema: "prisma/schema.prisma",
  treatments: "src/lib/treatments/treatments.ts",
  lifecycle: "src/lib/treatments/lifecycle.ts",
  validation: "src/lib/validations/treatment.ts",
  actions: "src/app/treatments/actions.ts",
  treatmentsPage: "src/app/treatments/page.tsx",
  treatmentDetailPage: "src/app/treatments/[id]/page.tsx",
  treatmentForm: "src/app/treatments/_components/treatment-form.tsx",
  patientDetailPage: "src/app/patients/[id]/page.tsx",
  appointmentDetailPage: "src/app/appointments/[id]/page.tsx",
  dashboard: "src/lib/dashboard/dashboard-overview.ts",
  capabilities: "src/lib/auth/capabilities.ts",
  audit: "src/lib/audit/audit-log.ts",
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

const implementationText = Object.values(contents).join("\n");
const treatmentCoreText = [
  contents.schema,
  contents.treatments,
  contents.lifecycle,
  contents.validation,
  contents.actions,
  contents.treatmentsPage,
  contents.treatmentForm,
].join("\n");

function literal(value) {
  return new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
}

const requiredChecks = [
  ["Prisma TreatmentStatus enum", contents.schema, /enum TreatmentStatus\s*\{/],
  ["Prisma Treatment model", contents.schema, /model Treatment\s*\{/],
  ["PLANNED status token", implementationText, /\bPLANNED\b/],
  ["IN_PROGRESS status token", implementationText, /\bIN_PROGRESS\b/],
  ["COMPLETED status token", implementationText, /\bCOMPLETED\b/],
  ["CANCELLED status token", implementationText, /\bCANCELLED\b/],
  ["Treatment clinicId", contents.schema, /\bclinicId\b/],
  ["Treatment patientId", contents.schema, /\bpatientId\b/],
  ["Treatment appointmentId", contents.schema, /\bappointmentId\b/],
  [
    "Treatment assigned dentist membership",
    contents.schema,
    /\bassignedDentistMembershipId\b/,
  ],
  [
    "Treatment assigned assistant membership",
    contents.schema,
    /\bassignedAssistantMembershipId\b/,
  ],
  ["Treatment completedAt", contents.schema, /\bcompletedAt\b/],
  [
    "treatments.read capability guard",
    contents.treatments,
    /requireCapability\("treatments\.read"\)/,
  ],
  [
    "treatments.write capability guard",
    contents.treatments,
    /requireCapability\("treatments\.write"\)/,
  ],
  ["active patient validation", contents.treatments, /\bPatientStatus\.ACTIVE\b/],
  [
    "active membership validation",
    contents.treatments,
    /\bMembershipStatus\.ACTIVE\b/,
  ],
  ["dentist role validation", contents.treatments, /\bRole\.DENTIST\b/],
  [
    "dental assistant role validation",
    contents.treatments,
    /\bRole\.DENTAL_ASSISTANT\b/,
  ],
  [
    "treatment transition helper",
    contents.lifecycle + contents.treatments,
    /\bcanTransitionTreatmentStatus\b/,
  ],
  [
    "terminal treatment helper",
    contents.lifecycle + contents.treatments,
    /\bisTerminalTreatmentStatus\b/,
  ],
  ["treatment.created audit action", contents.actions, literal("treatment.created")],
  ["treatment.updated audit action", contents.actions, literal("treatment.updated")],
  [
    "treatment.status_changed audit action",
    contents.actions,
    literal("treatment.status_changed"),
  ],
  [
    "treatment.completed audit action",
    contents.actions,
    literal("treatment.completed"),
  ],
  [
    "treatment.cancelled audit action",
    contents.actions,
    literal("treatment.cancelled"),
  ],
  ["changedFields audit metadata", contents.actions, /\bchangedFields\b/],
  ["previousStatus audit metadata", contents.actions, /\bpreviousStatus\b/],
  ["newStatus audit metadata", contents.actions, /\bnewStatus\b/],
  ["treatment records UI", implementationText, /Treatment records/],
  ["draft operational note UI", implementationText, /Draft operational note/],
  [
    "human-authored operational note copy",
    implementationText,
    /Human-authored staff note for operational context only\./,
  ],
  ["create treatment UI", implementationText, /Create treatment/],
  ["treatments route link", implementationText, /\/treatments\b/],
  ["new treatment route link", implementationText, /\/treatments\/new\b/],
];

const forbiddenChecks = [
  ["Reopen treatment control", implementationText, /Reopen treatment/],
  ["reopenTreatment action", implementationText, /\breopenTreatment\b/],
  ["REOPEN control value", implementationText, /value="REOPEN"/],
  ["REOPENED status token", implementationText, /\bREOPENED\b/],
  ["reopen route", implementationText, /\/reopen\b/],
  ["reopenAction marker", implementationText, /\breopenAction\b/],
  ["reopenRoute marker", implementationText, /\breopenRoute\b/],
  ["ON_HOLD status token", implementationText, /\bON_HOLD\b/],
  ["PROPOSED status token", implementationText, /\bPROPOSED\b/],
  ["correction workflow", implementationText, /\bcorrection\b/i],
  ["deleteTreatment action", implementationText, /\bdeleteTreatment\b/],
  ["diagnosis scope", implementationText, /\bdiagnosis\b/i],
  ["recommendation scope", implementationText, /\brecommendation\b/i],
  ["approved treatment plan scope", implementationText, /approved treatment plan/i],
  ["clinical sign-off scope", implementationText, /clinical sign-off/i],
  ["AI-generated treatment core scope", treatmentCoreText, /AI-generated/i],
  ["generate note treatment core scope", treatmentCoreText, /generate note/i],
  ["procedure catalog scope", implementationText, /procedure catalog/i],
  ["CDT catalog scope", implementationText, /\bCDT\b/],
  ["billing automation scope", implementationText, /billing automation/i],
  ["odontogram scope", implementationText, /\bodontogram\b/i],
  ["radiograph scope", implementationText, /\bradiograph\b/i],
  ["metadata: input raw audit metadata", contents.actions, /metadata:\s*input\b/],
  ["before raw audit snapshot", contents.actions, /\bbefore:/],
  ["after raw audit snapshot", contents.actions, /\bafter:/],
  ["patientName metadata or DTO field", implementationText, /\bpatientName\b/],
  ["title raw audit result", contents.actions, /\btitle:\s*result\b/],
  ["code raw audit result", contents.actions, /\bcode:\s*result\b/],
  ["summary raw audit result", contents.actions, /\bsummary:\s*result\b/],
  ["draftNotes raw audit result", contents.actions, /\bdraftNotes:\s*result\b/],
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

if (failures.length > 0) {
  for (const failure of failures) {
    console.error(failure);
  }
  process.exitCode = 1;
} else {
  console.log("Phase 6 treatment static verification passed.");
}
