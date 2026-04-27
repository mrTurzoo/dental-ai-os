import "server-only";

import { BillingStatus, MembershipStatus, PatientStatus } from "@prisma/client";

import { getCurrentClinicContext } from "@/lib/auth/current-clinic";
import {
  type Capability,
  type StaffRole,
  getCapabilitiesForRole,
  hasCapability,
} from "@/lib/auth/capabilities";
import { prisma } from "@/lib/db/prisma";

const dashboardAccessError = "Unable to access the current clinic workspace.";

export type DashboardModuleKey =
  | "patients"
  | "appointments"
  | "treatments"
  | "billing"
  | "ai"
  | "audit";

export type DashboardReadinessStatus =
  | "setup_needed"
  | "foundation_ready"
  | "available";

export type DashboardSummaryItem = {
  kind: "real_count" | "real_status";
  label: string;
  value: number | string;
  detail: string;
};

export type DashboardQueueItem = {
  id: string;
  label: string;
  priority:
    | "setup"
    | "admin"
    | "clinical"
    | "front_desk"
    | "treatment"
    | "billing";
  status: DashboardReadinessStatus;
  detail: string;
  capability: Capability | null;
  moduleKey: DashboardModuleKey | "settings" | "staff";
};

export type DashboardReadinessItem = {
  moduleKey: DashboardModuleKey;
  label: string;
  status: DashboardReadinessStatus;
  detail: string;
  capability: Capability | null;
  href: null;
};

export type DashboardQuickAction = {
  label: string;
  href:
    | "/settings"
    | "/settings/staff"
    | "/patients"
    | "/patients/new"
    | "/appointments"
    | "/appointments/new"
    | "/treatments"
    | "/treatments/new"
    | "/billing"
    | "/billing/new"
    | "/ai"
    | "/ai/new"
    | "/audit";
  capability: Capability;
};

export type DashboardOverview = {
  clinic: { name: string; slug: string; timezone: string };
  actor: { role: StaffRole; capabilities: readonly Capability[] };
  summaries: DashboardSummaryItem[];
  roleQueue: DashboardQueueItem[];
  moduleReadiness: DashboardReadinessItem[];
  quickActions: DashboardQuickAction[];
  securityNotice: string;
};

type ClinicSettingsState = {
  exists: boolean;
};

const readinessCapabilities = {
  patients: ["patients.read"],
  appointments: ["appointments.read"],
  treatments: ["treatments.read"],
  billing: ["billing.read"],
  ai: ["ai.request", "ai.review"],
  audit: ["audit.read"],
} as const satisfies Record<DashboardModuleKey, readonly Capability[]>;

function getVisibleReadinessItems(role: StaffRole): DashboardReadinessItem[] {
  const readinessItems: DashboardReadinessItem[] = [
    {
      moduleKey: "patients",
      label: "Patient CRM",
      status: "available",
      detail: "Search, view, and manage clinic-scoped demo patient records.",
      capability: "patients.read",
      href: null,
    },
    {
      moduleKey: "appointments",
      label: "Appointments",
      status: "available",
      detail: "View today's schedule and the next 7 days for this clinic.",
      capability: "appointments.read",
      href: null,
    },
    {
      moduleKey: "treatments",
      label: "Treatments",
      status: "available",
      detail: "Track treatment records, assignments, and operational draft notes.",
      capability: "treatments.read",
      href: null,
    },
    {
      moduleKey: "billing",
      label: "Billing",
      status: "available",
      detail: "Review clinic billing records and payment-state context.",
      capability: "billing.read",
      href: null,
    },
    {
      moduleKey: "ai",
      label: "AI assistant",
      status: "available",
      detail:
        "Request and review bounded operational AI drafts for staff review.",
      capability: "ai.request",
      href: null,
    },
    {
      moduleKey: "audit",
      label: "Audit logs",
      status: "available",
      detail: "Review read-only clinic audit history with owner-only access.",
      capability: "audit.read",
      href: null,
    },
  ];

  return readinessItems.filter((item) =>
    readinessCapabilities[item.moduleKey].some((capability) =>
      hasCapability(role, capability),
    ),
  );
}

function getRoleQueue(
  role: StaffRole,
  settings: ClinicSettingsState,
): DashboardQueueItem[] {
  const settingsStatus: DashboardReadinessStatus = settings.exists
    ? "foundation_ready"
    : "setup_needed";

  const queueByRole = {
    CLINIC_OWNER: [
      {
        id: "owner-settings",
        label: "Clinic settings readiness",
        priority: "setup",
        status: settingsStatus,
        detail:
          "Keep profile, hours, slot defaults, and billing defaults ready for downstream modules.",
        capability: "clinic.settings.read",
        moduleKey: "settings",
      },
      {
        id: "owner-staff",
        label: "Staff coverage",
        priority: "admin",
        status: "foundation_ready",
        detail:
          "Review active memberships and role coverage before patient workflows begin.",
        capability: "staff.read",
        moduleKey: "staff",
      },
      {
        id: "owner-audit",
        label: "Audit log review",
        priority: "admin",
        status: "available",
        detail:
          "Open the read-only audit history for clinic-scoped investigation.",
        capability: "audit.read",
        moduleKey: "audit",
      },
    ],
    DENTIST: [
      {
        id: "dentist-patient-readiness",
        label: "Clinical record readiness",
        priority: "clinical",
        status: "available",
        detail:
          "Use /patients for clinic-scoped demo patient profiles and linked appointment context.",
        capability: "patients.read",
        moduleKey: "patients",
      },
      {
        id: "dentist-treatment-readiness",
        label: "Treatment workflow readiness",
        priority: "treatment",
        status: "available",
        detail:
          "Track treatment records, assignments, and operational draft notes.",
        capability: "treatments.read",
        moduleKey: "treatments",
      },
      {
        id: "dentist-ai-review",
        label: "AI review readiness",
        priority: "clinical",
        status: "available",
        detail:
          "Request and review bounded operational AI drafts for staff review.",
        capability: "ai.review",
        moduleKey: "ai",
      },
    ],
    RECEPTIONIST: [
      {
        id: "reception-patient-intake",
        label: "Patient intake readiness",
        priority: "front_desk",
        status: "available",
        detail:
          "Use /patients to search records or /patients/new to add demo patient profiles for the current clinic.",
        capability: "patients.write",
        moduleKey: "patients",
      },
      {
        id: "reception-scheduling",
        label: "Scheduling readiness",
        priority: "front_desk",
        status: "available",
        detail: "View today's schedule and create clinic appointments.",
        capability: "appointments.write",
        moduleKey: "appointments",
      },
    ],
    DENTAL_ASSISTANT: [
      {
        id: "assistant-appointment-context",
        label: "Appointment context readiness",
        priority: "treatment",
        status: "available",
        detail: "View today's schedule and near-term appointment context.",
        capability: "appointments.read",
        moduleKey: "appointments",
      },
      {
        id: "assistant-treatment-support",
        label: "Treatment support readiness",
        priority: "treatment",
        status: "available",
        detail: "Track treatment records, assignments, and operational draft notes.",
        capability: "treatments.write",
        moduleKey: "treatments",
      },
      {
        id: "assistant-ai-request",
        label: "AI draft readiness",
        priority: "treatment",
        status: "available",
        detail: "Request bounded operational AI drafts for staff review.",
        capability: "ai.request",
        moduleKey: "ai",
      },
    ],
    BILLING_ADMIN: [
      {
        id: "billing-preferences",
        label: "Billing workflow setup",
        priority: "billing",
        status: "available",
        detail: "Review clinic billing records and create eligible records from linked operational context.",
        capability: "billing.read",
        moduleKey: "billing",
      },
      {
        id: "billing-patient-context",
        label: "Patient context readiness",
        priority: "billing",
        status: "available",
        detail:
          "Patient CRM is available at /patients so billing records can later stay clinic-scoped.",
        capability: "patients.read",
        moduleKey: "patients",
      },
    ],
  } as const satisfies Record<StaffRole, readonly DashboardQueueItem[]>;

  return queueByRole[role].filter((item) =>
    item.capability ? hasCapability(role, item.capability) : true,
  );
}

function getQuickActions(role: StaffRole): DashboardQuickAction[] {
  const actions: DashboardQuickAction[] = [];

  if (hasCapability(role, "clinic.settings.read")) {
    actions.push({
      label: "Clinic Settings",
      href: "/settings",
      capability: "clinic.settings.read",
    });
  }

  if (hasCapability(role, "staff.read")) {
    actions.push({
      label: "Staff Roles",
      href: "/settings/staff",
      capability: "staff.read",
    });
  }

  if (hasCapability(role, "patients.read")) {
    actions.push({
      label: "Patient CRM",
      href: "/patients",
      capability: "patients.read",
    });
  }

  if (hasCapability(role, "patients.write")) {
    actions.push({
      label: "Add patient",
      href: "/patients/new",
      capability: "patients.write",
    });
  }

  if (hasCapability(role, "appointments.read")) {
    actions.push({
      label: "Appointments",
      href: "/appointments",
      capability: "appointments.read",
    });
  }

  if (hasCapability(role, "appointments.write")) {
    actions.push({
      label: "Create appointment",
      href: "/appointments/new",
      capability: "appointments.write",
    });
  }

  if (hasCapability(role, "treatments.read")) {
    actions.push({
      label: "Treatments",
      href: "/treatments",
      capability: "treatments.read",
    });
  }

  if (hasCapability(role, "treatments.write")) {
    actions.push({
      label: "Create treatment",
      href: "/treatments/new",
      capability: "treatments.write",
    });
  }

  if (hasCapability(role, "billing.read")) {
    actions.push({
      label: "Billing records",
      href: "/billing",
      capability: "billing.read",
    });
  }

  if (hasCapability(role, "billing.write")) {
    actions.push({
      label: "Create billing record",
      href: "/billing/new",
      capability: "billing.write",
    });
  }

  if (hasCapability(role, "ai.review")) {
    actions.push({
      label: "Open AI review queue",
      href: "/ai",
      capability: "ai.review",
    });
  }

  if (hasCapability(role, "ai.request")) {
    actions.push({
      label: "Request AI draft",
      href: "/ai/new",
      capability: "ai.request",
    });
  }

  if (hasCapability(role, "audit.read")) {
    actions.push({
      label: "Audit logs",
      href: "/audit",
      capability: "audit.read",
    });
  }

  return actions;
}

export async function getDashboardOverview(): Promise<DashboardOverview> {
  const access = await getCurrentClinicContext();
  const role = access.role as StaffRole;
  const capabilities = getCapabilitiesForRole(role);
  const canReadAudit = hasCapability(role, "audit.read");
  const canReadBilling = hasCapability(role, "billing.read");

  const [
    clinic,
    activeStaffCount,
    totalStaffCount,
    activePatientCount,
    openBillingCount,
    auditCaptureCount,
  ] =
    await Promise.all([
      prisma.clinic.findUnique({
        where: { id: access.clinicId },
        select: {
          name: true,
          slug: true,
          timezone: true,
          settings: {
            select: {
              displayName: true,
              timezone: true,
              businessHoursJson: true,
              appointmentSlotDefaultsJson: true,
              billingPreferencesJson: true,
            },
          },
        },
      }),
      prisma.staffMembership.count({
        where: {
          clinicId: access.clinicId,
          status: MembershipStatus.ACTIVE,
        },
      }),
      prisma.staffMembership.count({
        where: { clinicId: access.clinicId },
      }),
      prisma.patient.count({
        where: {
          clinicId: access.clinicId,
          status: PatientStatus.ACTIVE,
        },
      }),
      canReadBilling
        ? prisma.billingRecord.count({
            where: {
              clinicId: access.clinicId,
              status: {
                in: [
                  BillingStatus.DRAFT,
                  BillingStatus.ISSUED,
                  BillingStatus.PARTIALLY_PAID,
                ],
              },
              balanceDue: { gt: 0 },
            },
          })
        : Promise.resolve(null),
      canReadAudit
        ? prisma.auditLog.count({
            where: { clinicId: access.clinicId },
          })
        : Promise.resolve(null),
    ]);

  if (!clinic) {
    throw new Error(dashboardAccessError);
  }

  const settings = { exists: clinic.settings !== null };
  const summaries: DashboardSummaryItem[] = [
    {
      kind: "real_count",
      label: "Active staff",
      value: activeStaffCount,
      detail: "ACTIVE memberships in the current clinic.",
    },
    {
      kind: "real_count",
      label: "Memberships",
      value: totalStaffCount,
      detail: "All staff memberships scoped to this clinic.",
    },
    {
      kind: "real_status",
      label: "Settings",
      value: settings.exists ? "Configured" : "Needs setup",
      detail:
        "Clinic profile, business hours, slot defaults, and billing preferences.",
    },
    {
      kind: "real_count",
      label: "Active patients",
      value: activePatientCount,
      detail: "ACTIVE patient records scoped to this clinic.",
    },
  ];

  if (auditCaptureCount !== null) {
    summaries.push({
      kind: "real_count",
      label: "Audit capture",
      value: auditCaptureCount,
      detail: "Infrastructure events captured for this clinic.",
    });
  }

  if (openBillingCount !== null) {
    summaries.push({
      kind: "real_count",
      label: "Open billing",
      value: openBillingCount,
      detail: "Open billing records scoped to this clinic.",
    });
  }

  return {
    clinic: {
      name: clinic.settings?.displayName ?? clinic.name,
      slug: clinic.slug || access.clinicSlug,
      timezone: clinic.settings?.timezone ?? access.timezone ?? clinic.timezone,
    },
    actor: { role, capabilities },
    summaries,
    roleQueue: getRoleQueue(role, settings),
    moduleReadiness: getVisibleReadinessItems(role),
    quickActions: getQuickActions(role),
    securityNotice: "Dashboard data is scoped to the active clinic membership.",
  };
}
