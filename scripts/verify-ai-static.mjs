import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const root = process.cwd();

const files = {
  schema: "prisma/schema.prisma",
  seed: "prisma/seed.ts",
  capabilities: "src/lib/auth/capabilities.ts",
  audit: "src/lib/audit/audit-log.ts",
  lifecycle: "src/lib/ai/lifecycle.ts",
  promptTemplates: "src/lib/ai/prompt-templates.ts",
  context: "src/lib/ai/context.ts",
  provider: "src/lib/ai/provider.ts",
  aiArtifacts: "src/lib/ai/ai-artifacts.ts",
  validation: "src/lib/validations/ai.ts",
  actions: "src/app/ai/actions.ts",
  aiPage: "src/app/ai/page.tsx",
  newAiPage: "src/app/ai/new/page.tsx",
  aiDetailPage: "src/app/ai/[id]/page.tsx",
  patientDetailPage: "src/app/patients/[id]/page.tsx",
  appointmentDetailPage: "src/app/appointments/[id]/page.tsx",
  treatmentDetailPage: "src/app/treatments/[id]/page.tsx",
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

function collectFiles(relativeDirectory, predicate = () => true) {
  const directory = path.join(root, relativeDirectory);
  const collected = [];

  function walk(currentDirectory) {
    for (const entry of readdirSync(currentDirectory)) {
      const fullPath = path.join(currentDirectory, entry);
      const stat = statSync(fullPath);

      if (stat.isDirectory()) {
        walk(fullPath);
        continue;
      }

      const relativePath = path.relative(root, fullPath).replace(/\\/g, "/");

      if (predicate(relativePath)) {
        collected.push(relativePath);
      }
    }
  }

  walk(directory);

  return collected;
}

function readFiles(relativePaths) {
  return relativePaths
    .map((relativePath) => readProjectFile(relativePath))
    .join("\n");
}

function sensitiveFieldPattern(fieldName) {
  const escaped = fieldName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  return new RegExp(
    [
      `\\b${escaped}\\s*:`,
      `\\.${escaped}\\b`,
      `\\["${escaped}"\\]`,
      `\\['${escaped}'\\]`,
    ].join("|"),
  );
}

const aiModuleFiles = collectFiles(
  "src/lib/ai",
  (relativePath) => relativePath.endsWith(".ts"),
);
const appFiles = collectFiles(
  "src/app",
  (relativePath) => /\.(?:ts|tsx)$/.test(relativePath),
);
const providerLeakFiles = [
  ...appFiles,
  ...collectFiles(
    "src/lib/dashboard",
    (relativePath) => /\.(?:ts|tsx)$/.test(relativePath),
  ),
  ...collectFiles(
    "src/lib/patients",
    (relativePath) => /\.(?:ts|tsx)$/.test(relativePath),
  ),
  ...collectFiles(
    "src/lib/appointments",
    (relativePath) => /\.(?:ts|tsx)$/.test(relativePath),
  ),
  ...collectFiles(
    "src/lib/treatments",
    (relativePath) => /\.(?:ts|tsx)$/.test(relativePath),
  ),
  ...collectFiles(
    "src/lib/billing",
    (relativePath) => /\.(?:ts|tsx)$/.test(relativePath),
  ),
].filter((relativePath) => relativePath !== "src/lib/ai/provider.ts");
const clientComponentFiles = collectFiles("src", (relativePath) => {
  if (!/\.(?:ts|tsx)$/.test(relativePath)) {
    return false;
  }

  return /^\s*["']use client["'];?/.test(readProjectFile(relativePath));
});

const providerLeakText = readFiles([
  ...new Set([...providerLeakFiles, ...clientComponentFiles]),
]);
const aiDalActionsUiText = [
  contents.aiArtifacts,
  contents.actions,
  contents.aiPage,
  contents.newAiPage,
  contents.aiDetailPage,
  readFiles(
    appFiles.filter((relativePath) => relativePath.startsWith("src/app/ai/")),
  ),
].join("\n");
const implementationSafetyText = [
  contents.actions,
  contents.provider,
  contents.context,
  contents.aiPage,
  contents.newAiPage,
  contents.aiDetailPage,
  contents.patientDetailPage,
  contents.appointmentDetailPage,
  contents.treatmentDetailPage,
].join("\n");
const promptAndContextText = [
  contents.context,
  contents.promptTemplates,
].join("\n");

const requiredChecks = [
  ["Prisma AiArtifactStatus enum", contents.schema, /enum AiArtifactStatus\s*\{/],
  ["Prisma AiArtifactType enum", contents.schema, /enum AiArtifactType\s*\{/],
  ["Prisma AiArtifact model", contents.schema, /model AiArtifact\s*\{/],
  ["AiArtifact clinicId", contents.schema, /\bclinicId\b/],
  [
    "AiArtifact requestedByMembershipId",
    contents.schema,
    /\brequestedByMembershipId\b/,
  ],
  [
    "AiArtifact reviewedByMembershipId",
    contents.schema,
    /\breviewedByMembershipId\b/,
  ],
  ["AiArtifact optional patientId", contents.schema, /\bpatientId\s+String\?/],
  [
    "AiArtifact optional appointmentId",
    contents.schema,
    /\bappointmentId\s+String\?/,
  ],
  [
    "AiArtifact optional treatmentId",
    contents.schema,
    /\btreatmentId\s+String\?/,
  ],
  ["AiArtifact inputSummary", contents.schema, /\binputSummary\b/],
  [
    "AiArtifact sanitizedPromptSnapshot",
    contents.schema,
    /\bsanitizedPromptSnapshot\b/,
  ],
  ["AiArtifact outputText", contents.schema, /\boutputText\b/],
  ["AiArtifact status", contents.schema, /\bstatus\s+AiArtifactStatus\b/],
  ["AiArtifact reviewedAt", contents.schema, /\breviewedAt\s+DateTime\?/],
  ["GENERATED status token", contents.schema + contents.validation, /\bGENERATED\b/],
  ["APPROVED status token", contents.schema + contents.validation, /\bAPPROVED\b/],
  ["REJECTED status token", contents.schema + contents.validation, /\bREJECTED\b/],
  ["DISCARDED status token", contents.schema + contents.validation, /\bDISCARDED\b/],
  [
    "INTERNAL_HANDOFF type token",
    contents.schema + contents.validation,
    /\bINTERNAL_HANDOFF\b/,
  ],
  [
    "FOLLOW_UP_DRAFT type token",
    contents.schema + contents.validation,
    /\bFOLLOW_UP_DRAFT\b/,
  ],
  [
    "VISIT_SUMMARY type token",
    contents.schema + contents.validation,
    /\bVISIT_SUMMARY\b/,
  ],
  [
    "NOTE_CLEANUP type token",
    contents.schema + contents.validation,
    /\bNOTE_CLEANUP\b/,
  ],
  [
    "NEXT_STEP_CHECKLIST type token",
    contents.schema + contents.validation,
    /\bNEXT_STEP_CHECKLIST\b/,
  ],
  ["ai.request capability definition", contents.capabilities, /"ai\.request"/],
  ["ai.review capability definition", contents.capabilities, /"ai\.review"/],
  [
    "DENTIST ai.request role mapping",
    contents.capabilities,
    /DENTIST:[\s\S]*"ai\.request"/,
  ],
  [
    "DENTIST ai.review role mapping",
    contents.capabilities,
    /DENTIST:[\s\S]*"ai\.review"/,
  ],
  [
    "DENTAL_ASSISTANT ai.request role mapping",
    contents.capabilities,
    /DENTAL_ASSISTANT:[\s\S]*"ai\.request"/,
  ],
  [
    "AI request capability guard",
    contents.aiArtifacts,
    /requireCapability\("ai\.request"\)/,
  ],
  [
    "AI review capability guard",
    contents.aiArtifacts,
    /requireCapability\("ai\.review"\)/,
  ],
  [
    "Prompt draft-only safety label",
    contents.promptTemplates,
    literal("AI-generated draft for staff review only"),
  ],
  [
    "Prompt human review label",
    contents.promptTemplates,
    literal("Requires human review"),
  ],
  ["Prompt forbids diagnosis", contents.promptTemplates, /\bdiagnosis\b/i],
  [
    "Prompt forbids treatment recommendations",
    contents.promptTemplates,
    /treatment recommendations/i,
  ],
  [
    "Prompt forbids medical certainty",
    contents.promptTemplates,
    /medical certainty/i,
  ],
  ["Prompt forbids billing advice", contents.promptTemplates, /billing advice/i],
  [
    "Prompt forbids automatic record updates",
    contents.promptTemplates,
    /automatic record updates/i,
  ],
  ["Provider reads OPENAI_API_KEY", contents.provider, /OPENAI_API_KEY/],
  ["Provider reads OPENAI_MODEL", contents.provider, /OPENAI_MODEL/],
  [
    "Provider calls Responses API",
    contents.provider,
    literal("https://api.openai.com/v1/responses"),
  ],
  ["Provider disables OpenAI storage", contents.provider, /store:\s*false/],
  [
    "Provider has deterministic mock fallback",
    contents.provider,
    /providerMode:\s*"mock"|mock-\$\{input\.artifactType\.toLowerCase\(\)\}/,
  ],
  ["ai.generated audit action", contents.actions, literal("ai.generated")],
  ["ai.approved audit action", contents.actions, literal("ai.approved")],
  ["ai.rejected audit action", contents.actions, literal("ai.rejected")],
  ["ai.discarded audit action", contents.actions, literal("ai.discarded")],
  [
    "/ai draft-only language",
    contents.aiPage,
    literal("AI-generated draft for staff review only"),
  ],
  [
    "/ai/new draft-only language",
    contents.newAiPage,
    literal("AI-generated draft for staff review only"),
  ],
  [
    "/ai/[id] draft-only language",
    contents.aiDetailPage,
    literal("AI-generated draft for staff review only"),
  ],
  [
    "/ai/[id] no writeback copy",
    contents.aiDetailPage,
    /does not update patient, appointment, treatment, billing, or communication records/,
  ],
  [
    "Dashboard gates AI through ai.request or ai.review",
    contents.dashboard,
    /ai:\s*\["ai\.request",\s*"ai\.review"\]/,
  ],
  [
    "Patient AI panel capability marker",
    contents.patientDetailPage,
    /data-capabilities=\{aiCapabilityGate\.join\(" "\)\}/,
  ],
  [
    "Appointment AI panel capability marker",
    contents.appointmentDetailPage,
    /data-capabilities=\{aiCapabilityGate\.join\(" "\)\}/,
  ],
  [
    "Treatment AI panel capability marker",
    contents.treatmentDetailPage,
    /data-capabilities=\{aiCapabilityGate\.join\(" "\)\}/,
  ],
];

const forbiddenChecks = [
  ...[
    "firstName",
    "lastName",
    "dateOfBirth",
    "phone",
    "email",
    "addressLine",
    "notes",
    "draftNotes",
    "summary",
    "reason",
    "lineItems",
    "totalAmount",
    "amountPaid",
    "balanceDue",
  ].map((fieldName) => [
    `Raw sensitive field in prompt/context modules: ${fieldName}`,
    promptAndContextText,
    sensitiveFieldPattern(fieldName),
  ]),
  [
    "Provider API key outside provider",
    providerLeakText,
    /OPENAI_API_KEY/,
  ],
  ["OpenAI SDK construction outside provider", providerLeakText, /new OpenAI/],
  ["OpenAI API host outside provider", providerLeakText, /api\.openai\.com/],
  [
    "Responses API endpoint outside provider",
    providerLeakText,
    /\/v1\/responses/,
  ],
  ["applyAi writeback marker", aiDalActionsUiText, /\bapplyAi\b/],
  ["applyToPatient writeback marker", aiDalActionsUiText, /\bapplyToPatient\b/],
  ["updatePatient writeback marker", aiDalActionsUiText, /\bupdatePatient\b/],
  [
    "updateAppointment writeback marker",
    aiDalActionsUiText,
    /\bupdateAppointment\b/,
  ],
  [
    "updateTreatment writeback marker",
    aiDalActionsUiText,
    /\bupdateTreatment\b/,
  ],
  ["createBilling writeback marker", aiDalActionsUiText, /\bcreateBilling\b/],
  ["sendMessage writeback marker", aiDalActionsUiText, /\bsendMessage\b/],
  ["sendEmail writeback marker", aiDalActionsUiText, /\bsendEmail\b/],
  ["sendSms writeback marker", aiDalActionsUiText, /\bsendSms\b/],
  [
    "diagnosis support actionable scope",
    implementationSafetyText,
    /diagnosis support/i,
  ],
  [
    "treatment recommendation actionable scope",
    implementationSafetyText,
    /\btreatment recommendation\b/i,
  ],
  [
    "prescription draft actionable scope",
    implementationSafetyText,
    /prescription draft/i,
  ],
  [
    "clinical decision actionable scope",
    implementationSafetyText,
    /clinical decision/i,
  ],
  [
    "collection draft actionable scope",
    implementationSafetyText,
    /collection draft/i,
  ],
  ["billing summary actionable scope", implementationSafetyText, /billing summary/i],
  ["claim workflow actionable scope", implementationSafetyText, /claim workflow/i],
  [
    "insurance workflow actionable scope",
    implementationSafetyText,
    /insurance workflow/i,
  ],
  ["prompt audit leakage", contents.actions, /\bprompt\s*:/],
  ["outputText audit leakage", contents.actions, /\boutputText\s*:/],
  ["patientName audit leakage", contents.actions, /\bpatientName\b/],
  ["before audit snapshot leakage", contents.actions, /\bbefore\s*:/],
  ["after audit snapshot leakage", contents.actions, /\bafter\s*:/],
  ["providerPayload audit leakage", contents.actions, /\bproviderPayload\b/],
  ["lineItems audit leakage", contents.actions, /\blineItems\s*:/],
  ["totalAmount audit leakage", contents.actions, /\btotalAmount\s*:/],
  ["amountPaid audit leakage", contents.actions, /\bamountPaid\s*:/],
  ["balanceDue audit leakage", contents.actions, /\bbalanceDue\s*:/],
];

const failures = [];

for (const relativePath of aiModuleFiles) {
  const text = readProjectFile(relativePath);

  if (!/^import "server-only";/m.test(text)) {
    failures.push(`Missing server-only import in AI module: ${relativePath}`);
  }
}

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
  console.log("Phase 8 AI static verification passed.");
}
