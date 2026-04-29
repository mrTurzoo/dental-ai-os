import "server-only";

import {
  AppointmentStatus,
  MembershipStatus,
  PatientStatus,
  type Prisma,
} from "@prisma/client";

import { hasCapability, type StaffRole } from "@/lib/auth/capabilities";
import { requireCapability } from "@/lib/auth/require-capability";
import { prisma } from "@/lib/db/prisma";
import {
  activeAppointmentStatuses,
  canRescheduleAppointment,
  canTransitionAppointmentStatus,
} from "@/lib/appointments/lifecycle";
import {
  addClinicDays,
  getDefaultAppointmentDurationMinutes,
  getClinicDateRange,
  getTodayClinicDate,
  normalizeChairOrRoom,
  parseClinicWallTimeToUtc,
  validateAppointmentInterval,
} from "@/lib/appointments/scheduling";
import { businessHoursSchema, type BusinessHoursInput } from "@/lib/validations/clinic-settings";
import {
  cancelAppointmentInputSchema,
  createAppointmentInputSchema,
  appointmentScheduleQueryInputSchema,
  rescheduleAppointmentInputSchema,
  updateAppointmentInputSchema,
  updateAppointmentStatusInputSchema,
  type CreateAppointmentInput,
  type UpdateAppointmentInput,
} from "@/lib/validations/appointment";

type AppointmentAccess = Awaited<ReturnType<typeof requireCapability>>;

type AppointmentFieldError = {
  field: "assignedStaffMembershipId" | "chairOrRoom";
  message: string;
};

type AppointmentOverlapInput = {
  access: AppointmentAccess;
  assignedStaffMembershipId?: string | null;
  chairOrRoom?: string | null;
  scheduledStartAt: Date;
  scheduledEndAt: Date;
  excludeAppointmentId?: string;
};

type AppointmentEditableRecord = {
  status: AppointmentStatus;
};

type AppointmentEditableField =
  | "patientId"
  | "assignedStaffMembershipId"
  | "reason"
  | "chairOrRoom"
  | "notes";

const appointmentAccessError =
  "Unable to access the requested appointment for the current clinic.";
const patientAccessError =
  "Select an active patient in this clinic. Archived patients cannot receive new appointments.";
const staffAccessError = "Select active staff in this clinic.";
const schedulingSettingsError =
  "Unable to load clinic scheduling settings for the current clinic.";
const terminalAppointmentError =
  "This appointment is closed. Phase 5 does not allow edits to completed, cancelled, or no-show appointments.";

const staffOverlapMessage =
  "That staff member already has an active appointment at this time.";
const roomOverlapMessage = "That room already has an active appointment at this time.";

const appointmentListSelect = {
  id: true,
  status: true,
  scheduledStartAt: true,
  scheduledEndAt: true,
  reason: true,
  chairOrRoom: true,
  notes: true,
  updatedAt: true,
  patient: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
    },
  },
  assignedStaffMembership: {
    select: {
      id: true,
      user: {
        select: {
          fullName: true,
        },
      },
    },
  },
} satisfies Prisma.AppointmentSelect;

const appointmentDetailSelect = {
  ...appointmentListSelect,
  cancelledAt: true,
  createdAt: true,
  createdByMembership: {
    select: {
      id: true,
      user: {
        select: {
          fullName: true,
        },
      },
    },
  },
} satisfies Prisma.AppointmentSelect;

const appointmentFormSelect = {
  id: true,
  patientId: true,
  assignedStaffMembershipId: true,
  scheduledStartAt: true,
  scheduledEndAt: true,
  status: true,
  reason: true,
  chairOrRoom: true,
  notes: true,
  cancelledAt: true,
} satisfies Prisma.AppointmentSelect;

const appointmentMutationSelect = {
  id: true,
  patientId: true,
  assignedStaffMembershipId: true,
  scheduledStartAt: true,
  scheduledEndAt: true,
  status: true,
  reason: true,
  chairOrRoom: true,
  notes: true,
  cancelledAt: true,
} satisfies Prisma.AppointmentSelect;

type AppointmentListRecord = Prisma.AppointmentGetPayload<{
  select: typeof appointmentListSelect;
}>;

type AppointmentDetailRecord = Prisma.AppointmentGetPayload<{
  select: typeof appointmentDetailSelect;
}>;

type AppointmentFormRecord = Prisma.AppointmentGetPayload<{
  select: typeof appointmentFormSelect;
}>;

type AppointmentMutationRecord = Prisma.AppointmentGetPayload<{
  select: typeof appointmentMutationSelect;
}>;

export type AppointmentListItem = {
  appointmentId: string;
  status: AppointmentStatus;
  scheduledStartAt: string;
  scheduledEndAt: string;
  patient: {
    patientId: string;
    firstName: string;
    lastName: string;
  };
  assignedStaff: {
    staffMembershipId: string;
    fullName: string;
  } | null;
  chairOrRoom: string;
  reason: string;
  notes: string;
  updatedAt: string;
};

export type AppointmentDetail = AppointmentListItem & {
  cancelledAt: string | null;
  createdAt: string;
  timezone: string;
  createdByStaff: {
    staffMembershipId: string;
    fullName: string;
  };
  canWrite: boolean;
};

export type AppointmentFormOptions = {
  patients: Array<{
    patientId: string;
    firstName: string;
    lastName: string;
  }>;
  staff: Array<{
    staffMembershipId: string;
    fullName: string;
    role: StaffRole;
  }>;
  timezone: string;
  defaultDurationMinutes: number;
  businessHours: BusinessHoursInput;
};

export type AppointmentFormData = {
  appointmentId: string;
  patientId: string;
  assignedStaffMembershipId: string;
  scheduleDate: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  reason: string;
  chairOrRoom: string;
  notes: string;
};

export type AppointmentMutationResult = {
  clinicId: string;
  actorMembershipId: string;
  appointmentId: string;
  patientId: string;
  changed: boolean;
  changedFields: string[];
};

export type AppointmentStatusMutationResult = AppointmentMutationResult & {
  previousStatus: AppointmentStatus;
  newStatus: AppointmentStatus;
};

export type AppointmentScheduleData = {
  scheduleDate: string;
  timezone: string;
  status: AppointmentStatus | "";
  assignedStaffMembershipId: string;
  query: string;
  todayGroups: Array<{
    timeLabel: string;
    appointments: AppointmentListItem[];
  }>;
  nearTermDays: Array<{
    date: string;
    dateLabel: string;
    appointmentCount: number;
    appointments: Array<{
      appointmentId: string;
      href: string;
      label: string;
      status: AppointmentStatus;
      timeRange: string;
      patientLabel: string;
    }>;
    moreHref: string | null;
  }>;
  canWrite: boolean;
};

export type PatientAppointmentHistoryItem = {
  appointmentId: string;
  href: string;
  status: AppointmentStatus;
  dateLabel: string;
  timeRange: string;
  reason: string;
};

export type PatientAppointmentHistory = {
  timezone: string;
  canWrite: boolean;
  upcoming: PatientAppointmentHistoryItem[];
  recent: PatientAppointmentHistoryItem[];
};

function toIsoDateTime(value: Date) {
  return value.toISOString();
}

function toNullableIsoDateTime(value: Date | null) {
  return value ? toIsoDateTime(value) : null;
}

function toNullableString(value: string | undefined) {
  return value ?? null;
}

function formatClinicDateTimeParts(value: Date, timezone: string) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    calendar: "iso8601",
    numberingSystem: "latn",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const values = Object.fromEntries(
    formatter
      .formatToParts(value)
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );

  return {
    date: `${values.year}-${values.month}-${values.day}`,
    time: `${values.hour}:${values.minute}`,
  };
}

function formatClinicDateLabel(value: Date, timezone: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: timezone,
  }).format(value);
}

function formatClinicTimeLabel(value: Date, timezone: string) {
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: timezone,
  }).format(value);
}

function formatClinicTimeRange(startAt: Date, endAt: Date, timezone: string) {
  return `${formatClinicTimeLabel(startAt, timezone)} - ${formatClinicTimeLabel(
    endAt,
    timezone,
  )}`;
}

function formatPatientName(appointment: AppointmentListRecord) {
  return `${appointment.patient.firstName} ${appointment.patient.lastName}`;
}

function readRawScheduleParam(
  input: Record<string, unknown>,
  primaryKey: string,
  fallbackKey?: string,
) {
  const value = input[primaryKey] ?? (fallbackKey ? input[fallbackKey] : undefined);
  const normalizedValue = Array.isArray(value) ? value[0] : value;

  if (
    typeof normalizedValue === "string" &&
    normalizedValue.trim().length === 0
  ) {
    return undefined;
  }

  return normalizedValue;
}

function normalizeScheduleQueryInput(input: unknown, timezone: string) {
  const rawInput =
    input && typeof input === "object"
      ? (input as Record<string, unknown>)
      : {};

  return appointmentScheduleQueryInputSchema.parse({
    scheduleDate:
      readRawScheduleParam(rawInput, "scheduleDate", "date") ??
      getTodayClinicDate(timezone),
    assignedStaffMembershipId: readRawScheduleParam(
      rawInput,
      "assignedStaffMembershipId",
    ),
    status: readRawScheduleParam(rawInput, "status"),
    query: readRawScheduleParam(rawInput, "query", "q"),
  });
}

function toAppointmentListItem(
  appointment: AppointmentListRecord,
): AppointmentListItem {
  return {
    appointmentId: appointment.id,
    status: appointment.status,
    scheduledStartAt: toIsoDateTime(appointment.scheduledStartAt),
    scheduledEndAt: toIsoDateTime(appointment.scheduledEndAt),
    patient: {
      patientId: appointment.patient.id,
      firstName: appointment.patient.firstName,
      lastName: appointment.patient.lastName,
    },
    assignedStaff: appointment.assignedStaffMembership
      ? {
          staffMembershipId: appointment.assignedStaffMembership.id,
          fullName: appointment.assignedStaffMembership.user.fullName,
        }
      : null,
    chairOrRoom: appointment.chairOrRoom ?? "",
    reason: appointment.reason,
    notes: appointment.notes ?? "",
    updatedAt: toIsoDateTime(appointment.updatedAt),
  };
}

function toAppointmentDetail(
  appointment: AppointmentDetailRecord,
  canWrite: boolean,
  timezone: string,
): AppointmentDetail {
  return {
    ...toAppointmentListItem(appointment),
    cancelledAt: toNullableIsoDateTime(appointment.cancelledAt),
    createdAt: toIsoDateTime(appointment.createdAt),
    timezone,
    createdByStaff: {
      staffMembershipId: appointment.createdByMembership.id,
      fullName: appointment.createdByMembership.user.fullName,
    },
    canWrite,
  };
}

function toPatientAppointmentHistoryItem(
  appointment: AppointmentListRecord,
  timezone: string,
): PatientAppointmentHistoryItem {
  return {
    appointmentId: appointment.id,
    href: `/appointments/${appointment.id}`,
    status: appointment.status,
    dateLabel: formatClinicDateLabel(appointment.scheduledStartAt, timezone),
    timeRange: formatClinicTimeRange(
      appointment.scheduledStartAt,
      appointment.scheduledEndAt,
      timezone,
    ),
    reason: appointment.reason,
  };
}

function toAppointmentFormData(
  appointment: AppointmentFormRecord,
  timezone: string,
): AppointmentFormData {
  const start = formatClinicDateTimeParts(appointment.scheduledStartAt, timezone);
  const end = formatClinicDateTimeParts(appointment.scheduledEndAt, timezone);

  return {
    appointmentId: appointment.id,
    patientId: appointment.patientId,
    assignedStaffMembershipId: appointment.assignedStaffMembershipId ?? "",
    scheduleDate: start.date,
    startTime: start.time,
    endTime: end.time,
    status: appointment.status,
    reason: appointment.reason,
    chairOrRoom: appointment.chairOrRoom ?? "",
    notes: appointment.notes ?? "",
  };
}

function toAppointmentSchedule(input: {
  scheduleDate: string;
  startTime: string;
  endTime: string;
  timezone: string;
  businessHours: BusinessHoursInput;
}) {
  const scheduledStartAt = parseClinicWallTimeToUtc(
    input.scheduleDate,
    input.startTime,
    input.timezone,
  );
  const scheduledEndAt = parseClinicWallTimeToUtc(
    input.scheduleDate,
    input.endTime,
    input.timezone,
  );
  const interval = validateAppointmentInterval({
    scheduledStartAt,
    scheduledEndAt,
    businessHours: input.businessHours,
    timezone: input.timezone,
  });

  if (!interval.ok) {
    throw new Error(interval.message);
  }

  return { scheduledStartAt, scheduledEndAt };
}

function getChangedAppointmentFields(
  current: AppointmentMutationRecord,
  parsed: UpdateAppointmentInput,
): AppointmentEditableField[] {
  const changedFields: AppointmentEditableField[] = [];
  const normalizedChairOrRoom = normalizeChairOrRoom(parsed.chairOrRoom);

  if (current.patientId !== parsed.patientId) changedFields.push("patientId");
  if (
    (current.assignedStaffMembershipId ?? undefined) !==
    parsed.assignedStaffMembershipId
  ) {
    changedFields.push("assignedStaffMembershipId");
  }
  if (current.reason !== parsed.reason) changedFields.push("reason");
  if ((current.chairOrRoom ?? undefined) !== normalizedChairOrRoom) {
    changedFields.push("chairOrRoom");
  }
  if ((current.notes ?? undefined) !== parsed.notes) changedFields.push("notes");

  return changedFields;
}

function toAppointmentCreateData(
  access: AppointmentAccess,
  parsed: CreateAppointmentInput,
  schedule: { scheduledStartAt: Date; scheduledEndAt: Date },
) {
  return {
    clinicId: access.clinicId,
    patientId: parsed.patientId,
    assignedStaffMembershipId: parsed.assignedStaffMembershipId ?? null,
    createdByMembershipId: access.membershipId,
    scheduledStartAt: schedule.scheduledStartAt,
    scheduledEndAt: schedule.scheduledEndAt,
    status: AppointmentStatus.SCHEDULED,
    reason: parsed.reason,
    chairOrRoom: normalizeChairOrRoom(parsed.chairOrRoom) ?? null,
    notes: toNullableString(parsed.notes),
  };
}

function toAppointmentUpdateData(parsed: UpdateAppointmentInput) {
  return {
    patientId: parsed.patientId,
    assignedStaffMembershipId: parsed.assignedStaffMembershipId ?? null,
    reason: parsed.reason,
    chairOrRoom: normalizeChairOrRoom(parsed.chairOrRoom) ?? null,
    notes: toNullableString(parsed.notes),
  };
}

export async function validateActivePatientForClinic(
  access: AppointmentAccess,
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

export async function validateStaffMembershipForClinic(
  access: AppointmentAccess,
  staffMembershipId: string | null | undefined,
) {
  if (!staffMembershipId) {
    return null;
  }

  const staffMembership = await prisma.staffMembership.findFirst({
    where: {
      id: staffMembershipId,
      clinicId: access.clinicId,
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

export async function getClinicSchedulingSettings(access: AppointmentAccess) {
  const settings = await prisma.clinicSettings.findUnique({
    where: {
      clinicId: access.clinicId,
    },
    select: {
      timezone: true,
      businessHoursJson: true,
      appointmentSlotDefaultsJson: true,
    },
  });

  if (!settings) {
    throw new Error(schedulingSettingsError);
  }

  const businessHours = businessHoursSchema.parse(settings.businessHoursJson);
  const defaultDurationMinutes = getDefaultAppointmentDurationMinutes(
    settings.appointmentSlotDefaultsJson,
  );

  return {
    timezone: settings.timezone || access.timezone,
    businessHours,
    defaultDurationMinutes,
  };
}

export async function validateNoAppointmentOverlap({
  access,
  assignedStaffMembershipId,
  chairOrRoom,
  scheduledStartAt,
  scheduledEndAt,
  excludeAppointmentId,
}: AppointmentOverlapInput): Promise<AppointmentFieldError | null> {
  const baseWhere = {
    clinicId: access.clinicId,
    id: excludeAppointmentId ? { not: excludeAppointmentId } : undefined,
    status: { in: [...activeAppointmentStatuses] },
    scheduledStartAt: { lt: scheduledEndAt },
    scheduledEndAt: { gt: scheduledStartAt },
  } satisfies Prisma.AppointmentWhereInput;

  if (assignedStaffMembershipId) {
    const overlappingStaffAppointment = await prisma.appointment.findFirst({
      where: {
        ...baseWhere,
        assignedStaffMembershipId,
      },
      select: {
        id: true,
      },
    });

    if (overlappingStaffAppointment) {
      return {
        field: "assignedStaffMembershipId",
        message: staffOverlapMessage,
      };
    }
  }

  const normalizedChairOrRoom = normalizeChairOrRoom(chairOrRoom);

  if (normalizedChairOrRoom) {
    const overlappingRoomAppointment = await prisma.appointment.findFirst({
      where: {
        ...baseWhere,
        chairOrRoom: normalizedChairOrRoom,
      },
      select: {
        id: true,
      },
    });

    if (overlappingRoomAppointment) {
      return {
        field: "chairOrRoom",
        message: roomOverlapMessage,
      };
    }
  }

  return null;
}

export function assertAppointmentEditable(appointment: AppointmentEditableRecord) {
  if (!canRescheduleAppointment(appointment.status)) {
    throw new Error(terminalAppointmentError);
  }
}

export async function createAppointment(
  input: unknown,
): Promise<AppointmentMutationResult> {
  const access = await requireCapability("appointments.write");
  const parsed = createAppointmentInputSchema.parse(input);
  const settings = await getClinicSchedulingSettings(access);
  const schedule = toAppointmentSchedule({
    scheduleDate: parsed.scheduleDate,
    startTime: parsed.startTime,
    endTime: parsed.endTime,
    timezone: settings.timezone,
    businessHours: settings.businessHours,
  });

  await validateActivePatientForClinic(access, parsed.patientId);
  await validateStaffMembershipForClinic(
    access,
    parsed.assignedStaffMembershipId,
  );

  const overlap = await validateNoAppointmentOverlap({
    access,
    assignedStaffMembershipId: parsed.assignedStaffMembershipId,
    chairOrRoom: parsed.chairOrRoom,
    scheduledStartAt: schedule.scheduledStartAt,
    scheduledEndAt: schedule.scheduledEndAt,
  });

  if (overlap) {
    throw new Error(overlap.message);
  }

  const appointment = await prisma.appointment.create({
    data: toAppointmentCreateData(access, parsed, schedule),
    select: {
      id: true,
      patientId: true,
    },
  });

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.membershipId,
    appointmentId: appointment.id,
    patientId: appointment.patientId,
    changed: true,
    changedFields: [
      "patientId",
      "scheduledStartAt",
      "scheduledEndAt",
      "assignedStaffMembershipId",
      "chairOrRoom",
      "reason",
      "notes",
    ],
  };
}

export async function updateAppointment(
  input: unknown,
): Promise<AppointmentMutationResult> {
  const access = await requireCapability("appointments.write");
  const parsed = updateAppointmentInputSchema.parse(input);

  const currentAppointment = await prisma.appointment.findFirst({
    where: {
      id: parsed.appointmentId,
      clinicId: access.clinicId,
    },
    select: appointmentMutationSelect,
  });

  if (!currentAppointment) {
    throw new Error(appointmentAccessError);
  }

  assertAppointmentEditable(currentAppointment);
  await validateActivePatientForClinic(access, parsed.patientId);
  await validateStaffMembershipForClinic(
    access,
    parsed.assignedStaffMembershipId,
  );

  const changedFields = getChangedAppointmentFields(currentAppointment, parsed);

  if (changedFields.length > 0) {
    if (
      changedFields.includes("assignedStaffMembershipId") ||
      changedFields.includes("chairOrRoom")
    ) {
      const overlap = await validateNoAppointmentOverlap({
        access,
        assignedStaffMembershipId: parsed.assignedStaffMembershipId,
        chairOrRoom: parsed.chairOrRoom,
        scheduledStartAt: currentAppointment.scheduledStartAt,
        scheduledEndAt: currentAppointment.scheduledEndAt,
        excludeAppointmentId: currentAppointment.id,
      });

      if (overlap) {
        throw new Error(overlap.message);
      }
    }

    await prisma.appointment.updateMany({
      where: {
        id: parsed.appointmentId,
        clinicId: access.clinicId,
      },
      data: toAppointmentUpdateData(parsed),
    });
  }

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.membershipId,
    appointmentId: currentAppointment.id,
    patientId: parsed.patientId,
    changed: changedFields.length > 0,
    changedFields,
  };
}

export async function rescheduleAppointment(
  input: unknown,
): Promise<AppointmentMutationResult> {
  const access = await requireCapability("appointments.write");
  const parsed = rescheduleAppointmentInputSchema.parse(input);

  const currentAppointment = await prisma.appointment.findFirst({
    where: {
      id: parsed.appointmentId,
      clinicId: access.clinicId,
    },
    select: appointmentMutationSelect,
  });

  if (!currentAppointment) {
    throw new Error(appointmentAccessError);
  }

  if (!canRescheduleAppointment(currentAppointment.status)) {
    throw new Error(terminalAppointmentError);
  }

  const settings = await getClinicSchedulingSettings(access);
  const schedule = toAppointmentSchedule({
    scheduleDate: parsed.scheduleDate,
    startTime: parsed.startTime,
    endTime: parsed.endTime,
    timezone: settings.timezone,
    businessHours: settings.businessHours,
  });
  const overlap = await validateNoAppointmentOverlap({
    access,
    assignedStaffMembershipId: currentAppointment.assignedStaffMembershipId,
    chairOrRoom: currentAppointment.chairOrRoom,
    scheduledStartAt: schedule.scheduledStartAt,
    scheduledEndAt: schedule.scheduledEndAt,
    excludeAppointmentId: currentAppointment.id,
  });

  if (overlap) {
    throw new Error(overlap.message);
  }

  const changed =
    currentAppointment.scheduledStartAt.getTime() !==
      schedule.scheduledStartAt.getTime() ||
    currentAppointment.scheduledEndAt.getTime() !==
      schedule.scheduledEndAt.getTime();

  if (changed) {
    await prisma.appointment.updateMany({
      where: {
        id: parsed.appointmentId,
        clinicId: access.clinicId,
      },
      data: {
        scheduledStartAt: schedule.scheduledStartAt,
        scheduledEndAt: schedule.scheduledEndAt,
      },
    });
  }

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.membershipId,
    appointmentId: currentAppointment.id,
    patientId: currentAppointment.patientId,
    changed,
    changedFields: changed ? ["scheduledStartAt", "scheduledEndAt"] : [],
  };
}

export async function cancelAppointment(
  input: unknown,
): Promise<AppointmentStatusMutationResult> {
  const access = await requireCapability("appointments.write");
  const parsed = cancelAppointmentInputSchema.parse(input);

  const currentAppointment = await prisma.appointment.findFirst({
    where: {
      id: parsed.appointmentId,
      clinicId: access.clinicId,
    },
    select: appointmentMutationSelect,
  });

  if (!currentAppointment) {
    throw new Error(appointmentAccessError);
  }

  assertAppointmentEditable(currentAppointment);

  await prisma.appointment.updateMany({
    where: {
      id: parsed.appointmentId,
      clinicId: access.clinicId,
    },
    data: {
      status: AppointmentStatus.CANCELLED,
      cancelledAt: new Date(),
    },
  });

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.membershipId,
    appointmentId: currentAppointment.id,
    patientId: currentAppointment.patientId,
    changed: true,
    changedFields: ["status", "cancelledAt"],
    previousStatus: currentAppointment.status,
    newStatus: AppointmentStatus.CANCELLED,
  };
}

export async function updateAppointmentStatus(
  input: unknown,
): Promise<AppointmentStatusMutationResult> {
  const access = await requireCapability("appointments.write");
  const parsed = updateAppointmentStatusInputSchema.parse(input);

  const currentAppointment = await prisma.appointment.findFirst({
    where: {
      id: parsed.appointmentId,
      clinicId: access.clinicId,
    },
    select: appointmentMutationSelect,
  });

  if (!currentAppointment) {
    throw new Error(appointmentAccessError);
  }

  if (!canTransitionAppointmentStatus(currentAppointment.status, parsed.status)) {
    throw new Error(
      "This status change is not available for the current appointment state.",
    );
  }

  const isCancelling = parsed.status === AppointmentStatus.CANCELLED;

  await prisma.appointment.updateMany({
    where: {
      id: parsed.appointmentId,
      clinicId: access.clinicId,
    },
    data: {
      status: parsed.status,
      cancelledAt: isCancelling ? new Date() : currentAppointment.cancelledAt,
    },
  });

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.membershipId,
    appointmentId: currentAppointment.id,
    patientId: currentAppointment.patientId,
    changed: true,
    changedFields: isCancelling ? ["status", "cancelledAt"] : ["status"],
    previousStatus: currentAppointment.status,
    newStatus: parsed.status,
  };
}

export async function getAppointmentFormOptions(): Promise<AppointmentFormOptions> {
  const access = await requireCapability("appointments.write");
  const settings = await getClinicSchedulingSettings(access);

  const [patients, staff] = await Promise.all([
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
        status: MembershipStatus.ACTIVE,
      },
      orderBy: [
        { role: "asc" },
        { createdAt: "asc" },
      ],
      select: {
        id: true,
        role: true,
        user: {
          select: {
            fullName: true,
          },
        },
      },
    }),
  ]);

  return {
    patients: patients.map((patient) => ({
      patientId: patient.id,
      firstName: patient.firstName,
      lastName: patient.lastName,
    })),
    staff: staff
      .map((membership) => ({
        staffMembershipId: membership.id,
        fullName: membership.user.fullName,
        role: membership.role as StaffRole,
      }))
      .sort((first, second) => first.fullName.localeCompare(second.fullName)),
    timezone: settings.timezone,
    defaultDurationMinutes: settings.defaultDurationMinutes,
    businessHours: settings.businessHours,
  };
}

export async function getAppointmentDetail(
  appointmentId: string,
): Promise<AppointmentDetail> {
  const access = await requireCapability("appointments.read");

  const appointment = await prisma.appointment.findFirst({
    where: {
      id: appointmentId,
      clinicId: access.clinicId,
    },
    select: appointmentDetailSelect,
  });

  if (!appointment) {
    throw new Error(appointmentAccessError);
  }

  return toAppointmentDetail(
    appointment,
    hasCapability(access.role as StaffRole, "appointments.write"),
    access.timezone,
  );
}

export async function getAppointmentFormData(
  appointmentId: string,
): Promise<AppointmentFormData> {
  const access = await requireCapability("appointments.write");

  const appointment = await prisma.appointment.findFirst({
    where: {
      id: appointmentId,
      clinicId: access.clinicId,
    },
    select: appointmentFormSelect,
  });

  if (!appointment) {
    throw new Error(appointmentAccessError);
  }

  assertAppointmentEditable(appointment);

  return toAppointmentFormData(appointment, access.timezone);
}

export async function listAppointmentSchedule(
  input: unknown,
): Promise<AppointmentScheduleData> {
  const access = await requireCapability("appointments.read");
  const parsed = normalizeScheduleQueryInput(input, access.timezone);
  const scheduleRange = getClinicDateRange(parsed.scheduleDate, access.timezone);
  const nearTermEndDate = addClinicDays(parsed.scheduleDate, 7);
  const nearTermRange = {
    start: scheduleRange.start,
    end: getClinicDateRange(nearTermEndDate, access.timezone).start,
  };
  const queryFilter: Prisma.AppointmentWhereInput = parsed.query
    ? {
        OR: [
          { patient: { firstName: { contains: parsed.query, mode: "insensitive" } } },
          { patient: { lastName: { contains: parsed.query, mode: "insensitive" } } },
          { chairOrRoom: { contains: parsed.query, mode: "insensitive" } },
        ],
      }
    : {};

  const appointmentWhere = {
    clinicId: access.clinicId,
    assignedStaffMembershipId: parsed.assignedStaffMembershipId,
    status: parsed.status,
    ...queryFilter,
  } satisfies Prisma.AppointmentWhereInput;

  const appointments = await prisma.appointment.findMany({
    where: {
      ...appointmentWhere,
      scheduledStartAt: {
        gte: nearTermRange.start,
        lt: nearTermRange.end,
      },
    },
    orderBy: [
      { scheduledStartAt: "asc" },
      { patient: { lastName: "asc" } },
      { patient: { firstName: "asc" } },
    ],
    select: appointmentListSelect,
  });

  const todayAppointments = appointments.filter(
    (appointment) =>
      appointment.scheduledStartAt >= scheduleRange.start &&
      appointment.scheduledStartAt < scheduleRange.end,
  );
  const groupedAppointments = new Map<string, AppointmentListItem[]>();

  for (const appointment of todayAppointments) {
    const timeLabel = formatClinicTimeLabel(
      appointment.scheduledStartAt,
      access.timezone,
    );
    const group = groupedAppointments.get(timeLabel) ?? [];
    group.push(toAppointmentListItem(appointment));
    groupedAppointments.set(timeLabel, group);
  }

  const nearTermDays = Array.from({ length: 7 }, (_, dayOffset) => {
    const date = addClinicDays(parsed.scheduleDate, dayOffset);
    const dayRange = getClinicDateRange(date, access.timezone);
    const dayAppointments = appointments.filter(
      (appointment) =>
        appointment.scheduledStartAt >= dayRange.start &&
        appointment.scheduledStartAt < dayRange.end,
    );
    const appointmentCount = dayAppointments.length;

    return {
      date,
      dateLabel: formatClinicDateLabel(dayRange.start, access.timezone),
      appointmentCount,
      appointments: dayAppointments.slice(0, 3).map((appointment) => ({
        appointmentId: appointment.id,
        href: `/appointments/${appointment.id}`,
        label: `${formatClinicTimeLabel(
          appointment.scheduledStartAt,
          access.timezone,
        )} ${formatPatientName(appointment)}`,
        status: appointment.status,
        timeRange: formatClinicTimeRange(
          appointment.scheduledStartAt,
          appointment.scheduledEndAt,
          access.timezone,
        ),
        patientLabel: formatPatientName(appointment),
      })),
      moreHref:
        appointmentCount > 3 ? `/appointments?date=${date}` : null,
    };
  });

  return {
    scheduleDate: parsed.scheduleDate,
    timezone: access.timezone,
    status: parsed.status ?? "",
    assignedStaffMembershipId: parsed.assignedStaffMembershipId ?? "",
    query: parsed.query ?? "",
    todayGroups: Array.from(groupedAppointments, ([timeLabel, group]) => ({
      timeLabel,
      appointments: group,
    })),
    nearTermDays,
    canWrite: hasCapability(access.role as StaffRole, "appointments.write"),
  };
}

export async function getPatientAppointmentHistory(
  patientId: string,
): Promise<PatientAppointmentHistory> {
  const access = await requireCapability("appointments.read");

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

  const now = new Date();
  const [upcoming, recent] = await Promise.all([
    prisma.appointment.findMany({
      where: {
        clinicId: access.clinicId,
        patientId: patient.id,
        status: {
          in: [
            AppointmentStatus.SCHEDULED,
            AppointmentStatus.CONFIRMED,
            AppointmentStatus.CHECKED_IN,
          ],
        },
        scheduledStartAt: {
          gte: now,
        },
      },
      orderBy: [
        { scheduledStartAt: "asc" },
        { patient: { lastName: "asc" } },
        { patient: { firstName: "asc" } },
      ],
      take: 5,
      select: appointmentListSelect,
    }),
    prisma.appointment.findMany({
      where: {
        clinicId: access.clinicId,
        patientId: patient.id,
        OR: [
          {
            scheduledStartAt: {
              lt: now,
            },
          },
          {
            status: {
              in: [
                AppointmentStatus.COMPLETED,
                AppointmentStatus.CANCELLED,
                AppointmentStatus.NO_SHOW,
              ],
            },
          },
        ],
      },
      orderBy: [
        { scheduledStartAt: "desc" },
        { patient: { lastName: "asc" } },
        { patient: { firstName: "asc" } },
      ],
      take: 5,
      select: appointmentListSelect,
    }),
  ]);

  return {
    timezone: access.timezone,
    canWrite: hasCapability(access.role as StaffRole, "appointments.write"),
    upcoming: upcoming.map((appointment) =>
      toPatientAppointmentHistoryItem(appointment, access.timezone),
    ),
    recent: recent.map((appointment) =>
      toPatientAppointmentHistoryItem(appointment, access.timezone),
    ),
  };
}
