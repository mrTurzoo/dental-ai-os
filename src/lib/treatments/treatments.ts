import "server-only";

import {
  MembershipStatus,
  PatientStatus,
  Role,
  TreatmentStatus,
  type Prisma,
} from "@prisma/client";

import { hasCapability, type StaffRole } from "@/lib/auth/capabilities";
import { requireCapability } from "@/lib/auth/require-capability";
import { prisma } from "@/lib/db/prisma";
import {
  canTransitionTreatmentStatus,
  isTerminalTreatmentStatus,
} from "@/lib/treatments/lifecycle";
import {
  createTreatmentInputSchema,
  treatmentListQueryInputSchema,
  updateTreatmentInputSchema,
  updateTreatmentStatusInputSchema,
} from "@/lib/validations/treatment";

type TreatmentAccess = Awaited<ReturnType<typeof requireCapability>>;

type TreatmentEditableRecord = {
  status: TreatmentStatus;
};

export type TreatmentMutationChangedField =
  | "patientId"
  | "appointmentId"
  | "assignedDentistMembershipId"
  | "assignedAssistantMembershipId"
  | "code"
  | "title"
  | "summary"
  | "draftNotes"
  | "status";

export type TreatmentMutationResult = {
  clinicId: string;
  actorMembershipId: string;
  treatmentId: string;
  patientId: string;
  appointmentId: string | null;
  changed: boolean;
  changedFields: TreatmentMutationChangedField[];
};

export type TreatmentStatusMutationResult = {
  clinicId: string;
  actorMembershipId: string;
  treatmentId: string;
  patientId: string;
  appointmentId: string | null;
  changed: boolean;
  changedFields: Array<"status" | "completedAt">;
  previousStatus: TreatmentStatus;
  newStatus: TreatmentStatus;
};

const treatmentAccessError =
  "Unable to access the requested treatment for the current clinic.";
const patientAccessError =
  "Select an active patient in this clinic. Archived patients cannot receive new treatments.";
const appointmentAccessError =
  "Select an appointment for the same clinic and patient.";
const staffAccessError = "Select active clinical staff in this clinic.";
const terminalTreatmentError =
  "This treatment is closed. Phase 6 does not allow edits to completed or cancelled treatments.";
const invalidStatusTransitionError =
  "This treatment status change is not allowed in Phase 6.";

const activeTreatmentStatuses: readonly TreatmentStatus[] = [
  "PLANNED",
  "IN_PROGRESS",
] as const;

const recentTreatmentStatuses: readonly TreatmentStatus[] = [
  "COMPLETED",
  "CANCELLED",
] as const;

const treatmentListSelect = {
  id: true,
  status: true,
  code: true,
  title: true,
  summary: true,
  draftNotes: true,
  completedAt: true,
  createdAt: true,
  updatedAt: true,
  patient: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      status: true,
    },
  },
  appointment: {
    select: {
      id: true,
      scheduledStartAt: true,
      scheduledEndAt: true,
    },
  },
  assignedDentistMembership: {
    select: {
      id: true,
      user: {
        select: {
          fullName: true,
        },
      },
    },
  },
  assignedAssistantMembership: {
    select: {
      id: true,
      user: {
        select: {
          fullName: true,
        },
      },
    },
  },
} satisfies Prisma.TreatmentSelect;

const treatmentDetailSelect = {
  ...treatmentListSelect,
  patientId: true,
  appointmentId: true,
  assignedDentistMembershipId: true,
  assignedAssistantMembershipId: true,
} satisfies Prisma.TreatmentSelect;

const treatmentFormSelect = {
  id: true,
  patientId: true,
  appointmentId: true,
  assignedDentistMembershipId: true,
  assignedAssistantMembershipId: true,
  code: true,
  title: true,
  status: true,
  summary: true,
  draftNotes: true,
} satisfies Prisma.TreatmentSelect;

const treatmentMutationSelect = {
  id: true,
  patientId: true,
  appointmentId: true,
  assignedDentistMembershipId: true,
  assignedAssistantMembershipId: true,
  code: true,
  title: true,
  status: true,
  summary: true,
  draftNotes: true,
} satisfies Prisma.TreatmentSelect;

const treatmentStatusMutationSelect = {
  id: true,
  patientId: true,
  appointmentId: true,
  status: true,
} satisfies Prisma.TreatmentSelect;

type TreatmentListRecord = Prisma.TreatmentGetPayload<{
  select: typeof treatmentListSelect;
}>;

type TreatmentDetailRecord = Prisma.TreatmentGetPayload<{
  select: typeof treatmentDetailSelect;
}>;

type TreatmentFormRecord = Prisma.TreatmentGetPayload<{
  select: typeof treatmentFormSelect;
}>;

export type TreatmentListItem = {
  treatmentId: string;
  status: TreatmentStatus;
  code: string;
  title: string;
  summary: string;
  draftNotes: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  patient: {
    patientId: string;
    firstName: string;
    lastName: string;
    status: PatientStatus;
  };
  appointment: {
    appointmentId: string;
    scheduledStartAt: string;
    scheduledEndAt: string;
  } | null;
  assignedDentist: {
    staffMembershipId: string;
    fullName: string;
  } | null;
  assignedAssistant: {
    staffMembershipId: string;
    fullName: string;
  } | null;
};

export type TreatmentDetail = TreatmentListItem & {
  patientId: string;
  appointmentId: string;
  assignedDentistMembershipId: string;
  assignedAssistantMembershipId: string;
  canWrite: boolean;
};

export type TreatmentFormOptions = {
  patients: Array<{
    patientId: string;
    firstName: string;
    lastName: string;
  }>;
  dentists: Array<{
    staffMembershipId: string;
    fullName: string;
  }>;
  assistants: Array<{
    staffMembershipId: string;
    fullName: string;
  }>;
  appointments: Array<{
    appointmentId: string;
    patientId: string;
    scheduledStartAt: string;
    scheduledEndAt: string;
  }>;
};

export type TreatmentFormData = {
  treatmentId: string;
  patientId: string;
  appointmentId: string;
  assignedDentistMembershipId: string;
  assignedAssistantMembershipId: string;
  code: string;
  title: string;
  status: TreatmentStatus;
  summary: string;
  draftNotes: string;
};

export type PatientTreatmentHistoryItem = {
  treatmentId: string;
  href: string;
  status: TreatmentStatus;
  title: string;
  code: string;
  assignedStaffLabel: string;
  updatedAt: string;
  completedAt: string | null;
};

export type PatientTreatmentHistory = {
  active: PatientTreatmentHistoryItem[];
  recent: PatientTreatmentHistoryItem[];
  canWrite: boolean;
};

export type AppointmentLinkedTreatments = {
  treatments: TreatmentListItem[];
  canWrite: boolean;
};

function toIsoDateTime(value: Date) {
  return value.toISOString();
}

function toNullableIsoDateTime(value: Date | null) {
  return value ? toIsoDateTime(value) : null;
}

function toOptionalString(value: string | null | undefined) {
  return value ?? "";
}

function toNullableString(value: string | null | undefined) {
  return value ?? null;
}

function getAssignedStaffLabel(treatment: TreatmentListRecord) {
  const names = [
    treatment.assignedDentistMembership?.user.fullName,
    treatment.assignedAssistantMembership?.user.fullName,
  ].filter(Boolean);

  return names.length > 0 ? names.join(", ") : "Unassigned";
}

function toTreatmentListItem(
  treatment: TreatmentListRecord,
): TreatmentListItem {
  return {
    treatmentId: treatment.id,
    status: treatment.status,
    code: toOptionalString(treatment.code),
    title: treatment.title,
    summary: toOptionalString(treatment.summary),
    draftNotes: toOptionalString(treatment.draftNotes),
    completedAt: toNullableIsoDateTime(treatment.completedAt),
    createdAt: toIsoDateTime(treatment.createdAt),
    updatedAt: toIsoDateTime(treatment.updatedAt),
    patient: {
      patientId: treatment.patient.id,
      firstName: treatment.patient.firstName,
      lastName: treatment.patient.lastName,
      status: treatment.patient.status,
    },
    appointment: treatment.appointment
      ? {
          appointmentId: treatment.appointment.id,
          scheduledStartAt: toIsoDateTime(treatment.appointment.scheduledStartAt),
          scheduledEndAt: toIsoDateTime(treatment.appointment.scheduledEndAt),
        }
      : null,
    assignedDentist: treatment.assignedDentistMembership
      ? {
          staffMembershipId: treatment.assignedDentistMembership.id,
          fullName: treatment.assignedDentistMembership.user.fullName,
        }
      : null,
    assignedAssistant: treatment.assignedAssistantMembership
      ? {
          staffMembershipId: treatment.assignedAssistantMembership.id,
          fullName: treatment.assignedAssistantMembership.user.fullName,
        }
      : null,
  };
}

function toTreatmentDetail(
  treatment: TreatmentDetailRecord,
  canWrite: boolean,
): TreatmentDetail {
  return {
    ...toTreatmentListItem(treatment),
    patientId: treatment.patientId,
    appointmentId: treatment.appointmentId ?? "",
    assignedDentistMembershipId: treatment.assignedDentistMembershipId ?? "",
    assignedAssistantMembershipId:
      treatment.assignedAssistantMembershipId ?? "",
    canWrite,
  };
}

function toTreatmentFormData(treatment: TreatmentFormRecord): TreatmentFormData {
  return {
    treatmentId: treatment.id,
    patientId: treatment.patientId,
    appointmentId: treatment.appointmentId ?? "",
    assignedDentistMembershipId: treatment.assignedDentistMembershipId ?? "",
    assignedAssistantMembershipId:
      treatment.assignedAssistantMembershipId ?? "",
    code: treatment.code ?? "",
    title: treatment.title,
    status: treatment.status,
    summary: treatment.summary ?? "",
    draftNotes: treatment.draftNotes ?? "",
  };
}

function toPatientTreatmentHistoryItem(
  treatment: TreatmentListRecord,
): PatientTreatmentHistoryItem {
  return {
    treatmentId: treatment.id,
    href: `/treatments/${treatment.id}`,
    status: treatment.status,
    title: treatment.title,
    code: treatment.code ?? "",
    assignedStaffLabel: getAssignedStaffLabel(treatment),
    updatedAt: toIsoDateTime(treatment.updatedAt),
    completedAt: toNullableIsoDateTime(treatment.completedAt),
  };
}

export async function validateActivePatientForTreatment(
  access: TreatmentAccess,
  patientId: string,
) {
  const patient = await prisma.patient.findFirst({
    where: {
      id: patientId,
      clinicId: access.clinicId,
      status: PatientStatus.ACTIVE,
    },
    select: {
      id: true,
    },
  });

  if (!patient) {
    throw new Error(patientAccessError);
  }

  return patient;
}

export async function validateTreatmentAppointmentLink({
  access,
  appointmentId,
  patientId,
}: {
  access: TreatmentAccess;
  appointmentId: string | null | undefined;
  patientId: string;
}) {
  if (!appointmentId) {
    return null;
  }

  const appointment = await prisma.appointment.findFirst({
    where: {
      id: appointmentId,
      clinicId: access.clinicId,
      patientId,
    },
    select: {
      id: true,
    },
  });

  if (!appointment) {
    throw new Error(appointmentAccessError);
  }

  return appointment;
}

export async function validateTreatmentClinicalStaffAssignment({
  access,
  staffMembershipId,
  requiredRole,
}: {
  access: TreatmentAccess;
  staffMembershipId: string | null | undefined;
  requiredRole: "DENTIST" | "DENTAL_ASSISTANT";
}) {
  if (!staffMembershipId) {
    return null;
  }

  const staffMembership = await prisma.staffMembership.findFirst({
    where: {
      id: staffMembershipId,
      clinicId: access.clinicId,
      role: requiredRole,
      status: MembershipStatus.ACTIVE,
    },
    select: {
      id: true,
    },
  });

  if (!staffMembership) {
    throw new Error(staffAccessError);
  }

  return staffMembership;
}

export function assertTreatmentEditable(treatment: TreatmentEditableRecord) {
  if (isTerminalTreatmentStatus(treatment.status)) {
    throw new Error(terminalTreatmentError);
  }
}

export async function listTreatments(input: unknown): Promise<{
  treatments: TreatmentListItem[];
  status: TreatmentStatus | "";
  assignedStaffMembershipId: string;
  query: string;
  staffFilters: Array<{ staffMembershipId: string; fullName: string }>;
  canWrite: boolean;
}> {
  const access = await requireCapability("treatments.read");
  const parsed = treatmentListQueryInputSchema.parse(input);
  const queryFilter: Prisma.TreatmentWhereInput = parsed.query
    ? {
        OR: [
          { title: { contains: parsed.query, mode: "insensitive" } },
          { code: { contains: parsed.query, mode: "insensitive" } },
          {
            patient: {
              firstName: { contains: parsed.query, mode: "insensitive" },
            },
          },
          {
            patient: {
              lastName: { contains: parsed.query, mode: "insensitive" },
            },
          },
        ],
      }
    : {};
  const assignmentFilter: Prisma.TreatmentWhereInput =
    parsed.assignedStaffMembershipId
      ? {
          OR: [
            {
              assignedDentistMembershipId:
                parsed.assignedStaffMembershipId,
            },
            {
              assignedAssistantMembershipId:
                parsed.assignedStaffMembershipId,
            },
          ],
        }
      : {};

  const [treatments, staffFilters] = await Promise.all([
    prisma.treatment.findMany({
      where: {
        clinicId: access.clinicId,
        status: parsed.status,
        ...assignmentFilter,
        ...queryFilter,
      },
      orderBy: [
        { updatedAt: "desc" },
        { patient: { lastName: "asc" } },
        { patient: { firstName: "asc" } },
      ],
      take: 50,
      select: treatmentListSelect,
    }),
    prisma.staffMembership.findMany({
      where: {
        clinicId: access.clinicId,
        role: { in: [Role.DENTIST, Role.DENTAL_ASSISTANT] },
        status: MembershipStatus.ACTIVE,
      },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        user: {
          select: {
            fullName: true,
          },
        },
      },
    }),
  ]);

  return {
    treatments: treatments.map(toTreatmentListItem),
    status: parsed.status ?? "",
    assignedStaffMembershipId: parsed.assignedStaffMembershipId ?? "",
    query: parsed.query ?? "",
    staffFilters: staffFilters
      .map((staff) => ({
        staffMembershipId: staff.id,
        fullName: staff.user.fullName,
      }))
      .sort((first, second) => first.fullName.localeCompare(second.fullName)),
    canWrite: hasCapability(access.role as StaffRole, "treatments.write"),
  };
}

export async function getTreatmentDetail(
  treatmentId: string,
): Promise<TreatmentDetail> {
  const access = await requireCapability("treatments.read");

  const treatment = await prisma.treatment.findFirst({
    where: {
      id: treatmentId,
      clinicId: access.clinicId,
    },
    select: treatmentDetailSelect,
  });

  if (!treatment) {
    throw new Error(treatmentAccessError);
  }

  return toTreatmentDetail(
    treatment,
    hasCapability(access.role as StaffRole, "treatments.write"),
  );
}

export async function getPatientTreatmentHistory(
  patientId: string,
): Promise<PatientTreatmentHistory> {
  const access = await requireCapability("treatments.read");

  const patient = await prisma.patient.findFirst({
    where: {
      id: patientId,
      clinicId: access.clinicId,
    },
    select: {
      id: true,
    },
  });

  if (!patient) {
    throw new Error(patientAccessError);
  }

  const [active, recent] = await Promise.all([
    prisma.treatment.findMany({
      where: {
        clinicId: access.clinicId,
        patientId: patient.id,
        status: { in: [...activeTreatmentStatuses] },
      },
      orderBy: [
        { updatedAt: "desc" },
        { title: "asc" },
      ],
      take: 5,
      select: treatmentListSelect,
    }),
    prisma.treatment.findMany({
      where: {
        clinicId: access.clinicId,
        patientId: patient.id,
        status: { in: [...recentTreatmentStatuses] },
      },
      orderBy: [
        { updatedAt: "desc" },
        { title: "asc" },
      ],
      take: 5,
      select: treatmentListSelect,
    }),
  ]);

  return {
    active: active.map(toPatientTreatmentHistoryItem),
    recent: recent.map(toPatientTreatmentHistoryItem),
    canWrite: hasCapability(access.role as StaffRole, "treatments.write"),
  };
}

export async function getAppointmentLinkedTreatments(
  appointmentId: string,
): Promise<AppointmentLinkedTreatments> {
  const access = await requireCapability("treatments.read");

  const appointment = await prisma.appointment.findFirst({
    where: {
      id: appointmentId,
      clinicId: access.clinicId,
    },
    select: {
      id: true,
    },
  });

  if (!appointment) {
    throw new Error(appointmentAccessError);
  }

  const treatments = await prisma.treatment.findMany({
    where: {
      clinicId: access.clinicId,
      appointmentId: appointment.id,
    },
    orderBy: [
      { updatedAt: "desc" },
      { title: "asc" },
    ],
    select: treatmentListSelect,
  });

  return {
    treatments: treatments.map(toTreatmentListItem),
    canWrite: hasCapability(access.role as StaffRole, "treatments.write"),
  };
}

export async function getTreatmentFormOptions(defaults?: {
  patientId?: string;
  appointmentId?: string;
}): Promise<TreatmentFormOptions> {
  const access = await requireCapability("treatments.write");

  if (defaults?.patientId) {
    await validateActivePatientForTreatment(access, defaults.patientId);
  }

  const appointmentPatientId = defaults?.appointmentId
    ? defaults.patientId ??
      (
        await prisma.appointment.findFirst({
          where: {
            id: defaults.appointmentId,
            clinicId: access.clinicId,
            patient: {
              status: PatientStatus.ACTIVE,
            },
          },
          select: {
            patientId: true,
          },
        })
      )?.patientId
    : undefined;

  if (defaults?.appointmentId) {
    await validateTreatmentAppointmentLink({
      access,
      appointmentId: defaults.appointmentId,
      patientId: appointmentPatientId ?? "",
    });
  }

  const [patients, dentists, assistants, appointments] = await Promise.all([
    prisma.patient.findMany({
      where: {
        clinicId: access.clinicId,
        status: PatientStatus.ACTIVE,
      },
      orderBy: [
        { lastName: "asc" },
        { firstName: "asc" },
      ],
      select: {
        id: true,
        firstName: true,
        lastName: true,
      },
    }),
    prisma.staffMembership.findMany({
      where: {
        clinicId: access.clinicId,
        role: Role.DENTIST,
        status: MembershipStatus.ACTIVE,
      },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        user: {
          select: {
            fullName: true,
          },
        },
      },
    }),
    prisma.staffMembership.findMany({
      where: {
        clinicId: access.clinicId,
        role: Role.DENTAL_ASSISTANT,
        status: MembershipStatus.ACTIVE,
      },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        user: {
          select: {
            fullName: true,
          },
        },
      },
    }),
    prisma.appointment.findMany({
      where: {
        clinicId: access.clinicId,
        patient: {
          status: PatientStatus.ACTIVE,
        },
      },
      orderBy: { scheduledStartAt: "desc" },
      take: 50,
      select: {
        id: true,
        patientId: true,
        scheduledStartAt: true,
        scheduledEndAt: true,
      },
    }),
  ]);

  return {
    patients: patients.map((patient) => ({
      patientId: patient.id,
      firstName: patient.firstName,
      lastName: patient.lastName,
    })),
    dentists: dentists
      .map((dentist) => ({
        staffMembershipId: dentist.id,
        fullName: dentist.user.fullName,
      }))
      .sort((first, second) => first.fullName.localeCompare(second.fullName)),
    assistants: assistants
      .map((assistant) => ({
        staffMembershipId: assistant.id,
        fullName: assistant.user.fullName,
      }))
      .sort((first, second) => first.fullName.localeCompare(second.fullName)),
    appointments: appointments.map((appointment) => ({
      appointmentId: appointment.id,
      patientId: appointment.patientId,
      scheduledStartAt: toIsoDateTime(appointment.scheduledStartAt),
      scheduledEndAt: toIsoDateTime(appointment.scheduledEndAt),
    })),
  };
}

export async function getTreatmentFormData(
  treatmentId: string,
): Promise<TreatmentFormData> {
  const access = await requireCapability("treatments.write");

  const treatment = await prisma.treatment.findFirst({
    where: {
      id: treatmentId,
      clinicId: access.clinicId,
    },
    select: treatmentFormSelect,
  });

  if (!treatment) {
    throw new Error(treatmentAccessError);
  }

  assertTreatmentEditable(treatment);

  return toTreatmentFormData(treatment);
}

export async function createTreatment(
  input: unknown,
): Promise<TreatmentMutationResult> {
  const access = await requireCapability("treatments.write");
  const parsed = createTreatmentInputSchema.parse(input);

  const patient = await validateActivePatientForTreatment(
    access,
    parsed.patientId,
  );
  const appointment = await validateTreatmentAppointmentLink({
    access,
    appointmentId: parsed.appointmentId,
    patientId: patient.id,
  });
  const dentist = await validateTreatmentClinicalStaffAssignment({
    access,
    staffMembershipId: parsed.assignedDentistMembershipId,
    requiredRole: "DENTIST",
  });
  const assistant = await validateTreatmentClinicalStaffAssignment({
    access,
    staffMembershipId: parsed.assignedAssistantMembershipId,
    requiredRole: "DENTAL_ASSISTANT",
  });

  const treatment = await prisma.treatment.create({
    data: {
      clinicId: access.clinicId,
      patientId: patient.id,
      appointmentId: appointment?.id ?? null,
      assignedDentistMembershipId: dentist?.id ?? null,
      assignedAssistantMembershipId: assistant?.id ?? null,
      code: parsed.code ?? null,
      title: parsed.title,
      summary: parsed.summary ?? null,
      draftNotes: parsed.draftNotes ?? null,
      status: TreatmentStatus.PLANNED,
    },
    select: {
      id: true,
      patientId: true,
      appointmentId: true,
    },
  });

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.actorMembershipId,
    treatmentId: treatment.id,
    patientId: treatment.patientId,
    appointmentId: treatment.appointmentId,
    changed: true,
    changedFields: [
      "patientId",
      "appointmentId",
      "assignedDentistMembershipId",
      "assignedAssistantMembershipId",
      "code",
      "title",
      "summary",
      "draftNotes",
      "status",
    ],
  };
}

export async function updateTreatment(
  input: unknown,
): Promise<TreatmentMutationResult> {
  const access = await requireCapability("treatments.write");
  const parsed = updateTreatmentInputSchema.parse(input);

  const currentTreatment = await prisma.treatment.findFirst({
    where: {
      id: parsed.treatmentId,
      clinicId: access.clinicId,
    },
    select: treatmentMutationSelect,
  });

  if (!currentTreatment) {
    throw new Error(treatmentAccessError);
  }

  assertTreatmentEditable(currentTreatment);

  const appointment = await validateTreatmentAppointmentLink({
    access,
    appointmentId: parsed.appointmentId,
    patientId: currentTreatment.patientId,
  });
  const dentist = await validateTreatmentClinicalStaffAssignment({
    access,
    staffMembershipId: parsed.assignedDentistMembershipId,
    requiredRole: "DENTIST",
  });
  const assistant = await validateTreatmentClinicalStaffAssignment({
    access,
    staffMembershipId: parsed.assignedAssistantMembershipId,
    requiredRole: "DENTAL_ASSISTANT",
  });

  const nextValues = {
    appointmentId: appointment?.id ?? null,
    assignedDentistMembershipId: dentist?.id ?? null,
    assignedAssistantMembershipId: assistant?.id ?? null,
    code: parsed.code ?? null,
    title: parsed.title,
    summary: parsed.summary ?? null,
    draftNotes: parsed.draftNotes ?? null,
  };
  const changedFields: TreatmentMutationResult["changedFields"] = [];

  for (const field of [
    "appointmentId",
    "assignedDentistMembershipId",
    "assignedAssistantMembershipId",
    "code",
    "title",
    "summary",
    "draftNotes",
  ] as const) {
    if (toNullableString(currentTreatment[field]) !== nextValues[field]) {
      changedFields.push(field);
    }
  }

  if (changedFields.length > 0) {
    await prisma.treatment.update({
      where: { id: currentTreatment.id },
      data: nextValues,
      select: { id: true },
    });
  }

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.actorMembershipId,
    treatmentId: currentTreatment.id,
    patientId: currentTreatment.patientId,
    appointmentId: nextValues.appointmentId,
    changed: changedFields.length > 0,
    changedFields,
  };
}

export async function updateTreatmentStatus(
  input: unknown,
): Promise<TreatmentStatusMutationResult> {
  const access = await requireCapability("treatments.write");
  const parsed = updateTreatmentStatusInputSchema.parse(input);

  const currentTreatment = await prisma.treatment.findFirst({
    where: {
      id: parsed.treatmentId,
      clinicId: access.clinicId,
    },
    select: treatmentStatusMutationSelect,
  });

  if (!currentTreatment) {
    throw new Error(treatmentAccessError);
  }

  if (!canTransitionTreatmentStatus(currentTreatment.status, parsed.status)) {
    throw new Error(invalidStatusTransitionError);
  }

  const changedFields: TreatmentStatusMutationResult["changedFields"] =
    parsed.status === TreatmentStatus.COMPLETED ||
    parsed.status === TreatmentStatus.CANCELLED
      ? ["status", "completedAt"]
      : ["status"];

  await prisma.treatment.update({
    where: { id: currentTreatment.id },
    data: {
      status: parsed.status,
      completedAt:
        parsed.status === TreatmentStatus.COMPLETED
          ? new Date()
          : parsed.status === TreatmentStatus.CANCELLED
            ? null
            : undefined,
    },
    select: { id: true },
  });

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.actorMembershipId,
    treatmentId: currentTreatment.id,
    patientId: currentTreatment.patientId,
    appointmentId: currentTreatment.appointmentId,
    changed: true,
    changedFields,
    previousStatus: currentTreatment.status,
    newStatus: parsed.status,
  };
}
