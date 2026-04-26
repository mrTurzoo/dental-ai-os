import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const root = process.cwd();

const files = {
  schema: "prisma/schema.prisma",
  appointments: "src/lib/appointments/appointments.ts",
  lifecycle: "src/lib/appointments/lifecycle.ts",
  scheduling: "src/lib/appointments/scheduling.ts",
  actions: "src/app/appointments/actions.ts",
  appointmentsPage: "src/app/appointments/page.tsx",
  appointmentDetailPage: "src/app/appointments/[id]/page.tsx",
  newAppointmentPage: "src/app/appointments/new/page.tsx",
  patientDetailPage: "src/app/patients/[id]/page.tsx",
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

function literal(value) {
  return new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
}

const requiredChecks = [
  ["Prisma AppointmentStatus enum", contents.schema, /enum AppointmentStatus\s*\{/],
  ["SCHEDULED status token", implementationText, /\bSCHEDULED\b/],
  ["CONFIRMED status token", implementationText, /\bCONFIRMED\b/],
  ["CHECKED_IN status token", implementationText, /\bCHECKED_IN\b/],
  ["COMPLETED status token", implementationText, /\bCOMPLETED\b/],
  ["CANCELLED status token", implementationText, /\bCANCELLED\b/],
  ["NO_SHOW status token", implementationText, /\bNO_SHOW\b/],
  ["Prisma Appointment model", contents.schema, /model Appointment\s*\{/],
  ["Appointment clinicId", contents.schema, /\bclinicId\b/],
  ["Appointment patientId", contents.schema, /\bpatientId\b/],
  [
    "appointments.read capability guard",
    contents.appointments,
    /requireCapability\("appointments\.read"\)/,
  ],
  [
    "appointments.write capability guard",
    contents.appointments,
    /requireCapability\("appointments\.write"\)/,
  ],
  ["active patient validation", contents.appointments, /\bPatientStatus\.ACTIVE\b/],
  [
    "active membership validation",
    contents.appointments,
    /\bMembershipStatus\.ACTIVE\b/,
  ],
  [
    "status transition helper",
    contents.lifecycle,
    /\bcanTransitionAppointmentStatus\b/,
  ],
  [
    "reschedule lifecycle helper",
    contents.lifecycle,
    /\bcanRescheduleAppointment\b/,
  ],
  ["appointment.created audit action", contents.actions, literal("appointment.created")],
  ["appointment.updated audit action", contents.actions, literal("appointment.updated")],
  [
    "appointment.rescheduled audit action",
    contents.actions,
    literal("appointment.rescheduled"),
  ],
  [
    "appointment.cancelled audit action",
    contents.actions,
    literal("appointment.cancelled"),
  ],
  [
    "appointment.status_changed audit action",
    contents.actions,
    literal("appointment.status_changed"),
  ],
  ["changedFields audit metadata", contents.actions, /\bchangedFields\b/],
  ["previousStatus audit metadata", contents.actions, /\bpreviousStatus\b/],
  ["newStatus audit metadata", contents.actions, /\bnewStatus\b/],
  ["today agenda UI", contents.appointmentsPage, /Today(?:'|&apos;)s agenda/],
  ["next 7 days UI", contents.appointmentsPage, /Next 7 days/],
  [
    "patient appointment history",
    contents.patientDetailPage + contents.appointments,
    /\bgetPatientAppointmentHistory\b/,
  ],
  ["appointments route link", implementationText, /\/appointments\b/],
  ["new appointment route link", implementationText, /\/appointments\/new\b/],
];

const forbiddenChecks = [
  ["RESCHEDULED status token", implementationText, /\bRESCHEDULED\b/],
  ["metadata: input raw audit metadata", contents.actions, /metadata:\s*input\b/],
  ["patientName metadata or DTO field", implementationText, /\bpatientName\b/],
  ["week grid UI", implementationText, /week grid/i],
  ["month grid UI", implementationText, /month grid/i],
  ["waitlist scope", implementationText, /\bwaitlist\b/i],
  ["online booking scope", implementationText, /online booking/i],
  ["SMS automation scope", implementationText, /\bSMS\b/],
  ["email automation scope", implementationText, /email automation/i],
  ["AI summary scope", implementationText, /AI summary/i],
  ["billing creation scope", implementationText, /billing creation/i],
  ["treatment creation scope", implementationText, /treatment creation/i],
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
  console.log("Phase 5 appointment static verification passed.");
}
