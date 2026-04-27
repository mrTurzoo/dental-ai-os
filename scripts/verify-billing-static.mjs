import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const root = process.cwd();

const files = {
  schema: "prisma/schema.prisma",
  calculations: "src/lib/billing/calculations.ts",
  lifecycle: "src/lib/billing/lifecycle.ts",
  billing: "src/lib/billing/billing.ts",
  validation: "src/lib/validations/billing.ts",
  actions: "src/app/billing/actions.ts",
  billingPage: "src/app/billing/page.tsx",
  billingDetailPage: "src/app/billing/[id]/page.tsx",
  patientDetailPage: "src/app/patients/[id]/page.tsx",
  treatmentDetailPage: "src/app/treatments/[id]/page.tsx",
  appointmentDetailPage: "src/app/appointments/[id]/page.tsx",
  dashboard: "src/lib/dashboard/dashboard-overview.ts",
  capabilities: "src/lib/auth/capabilities.ts",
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

function literal(value) {
  return new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
}

const requiredChecks = [
  ["Prisma BillingStatus enum", contents.schema, /enum BillingStatus\s*\{/],
  ["Prisma BillingRecord model", contents.schema, /model BillingRecord\s*\{/],
  ["Prisma BillingLineItem model", contents.schema, /model BillingLineItem\s*\{/],
  ["DRAFT status token", implementationText, /\bDRAFT\b/],
  ["ISSUED status token", implementationText, /\bISSUED\b/],
  ["PARTIALLY_PAID status token", implementationText, /\bPARTIALLY_PAID\b/],
  ["PAID status token", implementationText, /\bPAID\b/],
  ["VOID status token", implementationText, /\bVOID\b/],
  ["Billing clinicId", contents.schema, /\bclinicId\b/],
  ["Billing patientId", contents.schema, /\bpatientId\b/],
  ["Billing appointmentId", contents.schema, /\bappointmentId\b/],
  ["Billing treatmentId", contents.schema, /\btreatmentId\b/],
  ["Billing billingNumber", contents.schema, /\bbillingNumber\b/],
  ["Billing money Decimal precision", contents.schema, /@db\.Decimal\(12,\s*2\)/],
  ["Billing quantity Decimal precision", contents.schema, /@db\.Decimal\(10,\s*2\)/],
  [
    "clinic billing number uniqueness",
    contents.schema,
    /@@unique\(\[clinicId,\s*billingNumber\]\)/,
  ],
  [
    "unique MVP treatment billing link",
    contents.schema,
    /treatmentId\s+String\?\s+@unique/,
  ],
  [
    "calculateBillingTotals helper",
    contents.calculations + contents.billing,
    /\bcalculateBillingTotals\b/,
  ],
  [
    "Prisma Decimal money math",
    contents.calculations + contents.lifecycle + contents.billing,
    /new Prisma\.Decimal/,
  ],
  [
    "two-decimal money rounding",
    contents.calculations + contents.billing,
    /\.toDecimalPlaces\(2\)/,
  ],
  [
    "overpayment validation",
    contents.calculations + implementationText,
    /Amount paid cannot exceed total amount/,
  ],
  ["payment status helper", contents.lifecycle + contents.billing, /\bgetPaymentStatus\b/],
  [
    "terminal billing status helper",
    contents.lifecycle + implementationText,
    /\bisTerminalBillingStatus\b/,
  ],
  [
    "payment update status helper",
    contents.lifecycle + contents.billing,
    /\bcanUpdateBillingPayment\b/,
  ],
  [
    "billing.read capability guard",
    contents.billing,
    /requireCapability\("billing\.read"\)/,
  ],
  [
    "billing.write capability guard",
    contents.billing,
    /requireCapability\("billing\.write"\)/,
  ],
  [
    "treatment source validation",
    contents.billing,
    /\bvalidateBillingTreatmentSource\b/,
  ],
  [
    "appointment source validation",
    contents.billing,
    /\bvalidateBillingAppointmentSource\b/,
  ],
  ["active patient source validation", contents.billing, /\bPatientStatus\.ACTIVE\b/],
  [
    "completed treatment source validation",
    contents.billing,
    /\bTreatmentStatus\.COMPLETED\b/,
  ],
  [
    "completed appointment source validation",
    contents.billing,
    /\bAppointmentStatus\.COMPLETED\b/,
  ],
  ["billing.created audit action", contents.actions, literal("billing.created")],
  ["billing.updated audit action", contents.actions, literal("billing.updated")],
  ["billing.issued audit action", contents.actions, literal("billing.issued")],
  [
    "billing.payment_updated audit action",
    contents.actions,
    literal("billing.payment_updated"),
  ],
  ["billing.paid audit action", contents.actions, literal("billing.paid")],
  ["billing.voided audit action", contents.actions, literal("billing.voided")],
  ["billing route string", implementationText, /\/billing\b/],
  ["new billing route string", implementationText, /\/billing\/new\b/],
  ["create billing UI copy", implementationText, /Create billing record/],
  ["update payment UI copy", implementationText, /Update payment/],
  ["void billing UI copy", implementationText, /Void billing record/],
  [
    "billing permission denial copy",
    implementationText,
    /Billing access requires billing permissions\./,
  ],
  ["dashboard billing route", contents.dashboard, literal('"/billing"')],
  ["dashboard new billing route", contents.dashboard, literal('"/billing/new"')],
  ["dashboard billing read capability", contents.dashboard, /billing\.read/],
  ["dashboard billing write capability", contents.dashboard, /billing\.write/],
  ["billing.read capability definition", contents.capabilities, /billing\.read/],
  ["billing.write capability definition", contents.capabilities, /billing\.write/],
];

const forbiddenChecks = [
  ["parseFloat money source", contents.calculations, /\bparseFloat\b/],
  ["Number money source", contents.calculations, /\bNumber\s*\(/],
  ["Float money source", contents.calculations, /\bFloat\b/],
  ["PaymentTransaction implementation scope", implementationText, /\bPaymentTransaction\b/],
  ["Refund implementation scope", implementationText, /\bRefund\b/],
  ["refundBilling action", implementationText, /\brefundBilling\b/],
  ["refund route", implementationText, /\/refund\b/],
  ["writeOff implementation scope", implementationText, /\bwriteOff\b/],
  ["write-off action implementation scope", implementationText, /write-off action/i],
  ["reopenBilling action", implementationText, /\breopenBilling\b/],
  ["reopen route", implementationText, /\/reopen\b/],
  ["gateway implementation scope", implementationText, /\bgateway\b/i],
  ["processor implementation scope", implementationText, /\bprocessor\b/i],
  ["claim implementation scope", implementationText, /\bclaim\b/i],
  ["insurance implementation scope", implementationText, /\binsurance\b/i],
  ["clearinghouse implementation scope", implementationText, /\bclearinghouse\b/i],
  ["patient portal scope", implementationText, /patient portal/i],
  ["payment link scope", implementationText, /payment link/i],
  ["email invoice scope", implementationText, /email invoice/i],
  ["SMS invoice scope", implementationText, /SMS invoice/],
  ["AI-generated billing scope", implementationText, /AI-generated billing/i],
  ["generate billing AI scope", implementationText, /generate billing/i],
  ["collection draft AI scope", implementationText, /collection draft/i],
  ["totalAmount audit leakage", contents.actions, /\btotalAmount\s*:/],
  ["amountPaid audit leakage", contents.actions, /\bamountPaid\s*:/],
  ["balanceDue audit leakage", contents.actions, /\bbalanceDue\s*:/],
  ["lineItems audit leakage", contents.actions, /\blineItems\s*:/],
  ["description audit leakage", contents.actions, /\bdescription\s*:/],
  ["note audit leakage", contents.actions, /\bnote\s*:/],
  ["patientName audit leakage", contents.actions, /\bpatientName\b/],
  ["before raw audit snapshot", contents.actions, /\bbefore\s*:/],
  ["after raw audit snapshot", contents.actions, /\bafter\s*:/],
  ["raw FormData audit or action payload", contents.actions, /\bFormData\b/],
  ["destructive billing record delete", implementationText, /prisma\.billingRecord\.delete\b/],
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
  console.log("Phase 7 billing static verification passed.");
}
