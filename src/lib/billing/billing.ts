import "server-only";

import {
  AppointmentStatus,
  BillingStatus,
  PatientStatus,
  Prisma,
  TreatmentStatus,
} from "@prisma/client";

import { hasCapability, type StaffRole } from "@/lib/auth/capabilities";
import { requireCapability } from "@/lib/auth/require-capability";
import { calculateBillingTotals } from "@/lib/billing/calculations";
import {
  canEditBillingRecord,
  canUpdateBillingPayment,
  getPaymentStatus,
} from "@/lib/billing/lifecycle";
import { prisma } from "@/lib/db/prisma";
import {
  billingListQueryInputSchema,
  createBillingRecordInputSchema,
  updateBillingPaymentInputSchema,
  updateBillingRecordInputSchema,
  issueBillingRecordInputSchema,
  voidBillingRecordInputSchema,
  type CreateBillingRecordInput,
  type UpdateBillingRecordInput,
} from "@/lib/validations/billing";

type BillingAccess = Awaited<ReturnType<typeof requireCapability>>;

const billingAccessError =
  "Unable to access the requested billing record for the current clinic.";
const billingPatientError =
  "Select an active patient in this clinic. Archived patients cannot receive new billing records.";
const billingTreatmentError =
  "Select a completed, unbilled treatment for an active patient in this clinic.";
const billingAppointmentError =
  "Select a completed or past appointment for the same active patient in this clinic.";
const sourceRequiredError =
  "Select a completed treatment or eligible past appointment for this billing record.";
const draftEditError = "Only draft billing records can be edited in Phase 7.";
const issueError = "Only draft billing records can be issued in Phase 7.";
const paymentUpdateError =
  "Only issued or partially paid billing records can receive payment updates in Phase 7.";
const voidError =
  "Only draft, issued, or partially paid billing records can be voided in Phase 7.";

const moneyKeys = [
  "subtotalAmount",
  "discountAmount",
  "taxAmount",
  "totalAmount",
  "amountPaid",
  "balanceDue",
] as const;

const billingEditableFields = [
  "patientId",
  "sourceType",
  "treatmentId",
  "appointmentId",
  "lineItems",
  "discountAmount",
  "taxAmount",
  "note",
] as const;

type BillingEditableField = (typeof billingEditableFields)[number];

export type BillingListItem = {
  billingRecordId: string;
  billingNumber: string;
  href: string;
  status: BillingStatus;
  currency: string;
  patient: {
    patientId: string;
    firstName: string;
    lastName: string;
  };
  sourceType: "TREATMENT" | "APPOINTMENT";
  treatmentId: string;
  appointmentId: string;
  issuedAt: string | null;
  updatedAt: string;
} & Record<(typeof moneyKeys)[number], string>;

export type BillingDetail = BillingListItem &
  Record<"createdAt" | "paidAt" | "note", string | null> & {
    lineItems: Array<
      {
        billingLineItemId: string;
        description: string;
        quantity: string;
        unitPrice: string;
        lineTotal: string;
        sortOrder: number;
      }
    >;
    canWrite: boolean;
    canReadTreatments: boolean;
  };

export type BillingFormOptions = {
  patients: Array<{
    patientId: string;
    firstName: string;
    lastName: string;
  }>;
  treatments: TreatmentBillingContext[];
  appointments: AppointmentBillingContext[];
  defaults: {
    patientId: string;
    treatmentId: string;
    appointmentId: string;
  };
};

export type BillingFormData = Record<
  "billingRecordId" | "patientId" | "treatmentId" | "appointmentId" | "note",
  string
> &
  Record<"discountAmount" | "taxAmount", string> & {
    sourceType: "TREATMENT" | "APPOINTMENT";
    lineItems: Array<{
      description: string;
      quantity: string;
      unitPrice: string;
      sortOrder: number;
    }>;
  };

export type BillingMutationResult = {
  clinicId: string;
  actorMembershipId: string;
  billingRecordId: string;
  patientId: string;
  treatmentId: string | null;
  appointmentId: string | null;
  changed: boolean;
  changedFields: BillingEditableField[];
  previousStatus: BillingStatus;
  newStatus: BillingStatus;
};

export type BillingPaymentMutationResult = {
  clinicId: string;
  actorMembershipId: string;
  billingRecordId: string;
  patientId: string;
  treatmentId: string | null;
  appointmentId: string | null;
  changed: boolean;
  changedFields: Array<"amountPaid" | "balanceDue" | "paidAt" | "status">;
  previousStatus: BillingStatus;
  newStatus: BillingStatus;
};

export type PatientBillingHistory = {
  open: BillingListItem[];
  recent: BillingListItem[];
  canWrite: boolean;
};

export type LinkedTreatmentBillingContext = {
  existingBillingRecord: BillingListItem | null;
  createHref: string | null;
  canWrite: boolean;
};

export type LinkedAppointmentBillingContext = {
  billingRecords: BillingListItem[];
  createHref: string | null;
  canWrite: boolean;
};

export type TreatmentBillingContext = {
  treatmentId: string;
  patientId: string;
  appointmentId: string;
  title: string;
  code: string;
  completedAt: string | null;
};

export type AppointmentBillingContext = {
  appointmentId: string;
  patientId: string;
  scheduledStartAt: string;
  scheduledEndAt: string;
  status: AppointmentStatus;
  reason: string;
};

type BillingRecordForList = Prisma.BillingRecordGetPayload<{
  include: {
    patient: {
      select: {
        id: true;
        firstName: true;
        lastName: true;
      };
    };
  };
}>;

type BillingRecordWithLines = Prisma.BillingRecordGetPayload<{
  include: {
    patient: {
      select: {
        id: true;
        firstName: true;
        lastName: true;
      };
    };
    lineItems: true;
  };
}>;

type BillingSource = {
  patientId: string;
  treatmentId: string | null;
  appointmentId: string | null;
};

function toIsoDateTime(value: Date) {
  return value.toISOString();
}

function toNullableIsoDateTime(value: Date | null) {
  return value ? toIsoDateTime(value) : null;
}

function toMoneyString(value: Prisma.Decimal) {
  return value.toFixed(2);
}

function toLineItemQuantity(value: Prisma.Decimal) {
  return value.toFixed(2);
}

function sourceTypeForRecord(record: {
  treatmentId: string | null;
  appointmentId: string | null;
}): "TREATMENT" | "APPOINTMENT" {
  return record.treatmentId ? "TREATMENT" : "APPOINTMENT";
}

function withMoneyFields<T extends object>(
  base: T,
  record: Pick<BillingRecordForList, (typeof moneyKeys)[number]>,
): T & Record<(typeof moneyKeys)[number], string> {
  const result = { ...base } as T & Record<(typeof moneyKeys)[number], string>;

  for (const key of moneyKeys) {
    result[key] = toMoneyString(record[key]);
  }

  return result;
}

function toBillingListItem(record: BillingRecordForList): BillingListItem {
  return withMoneyFields(
    {
      billingRecordId: record.id,
      billingNumber: record.billingNumber,
      href: `/billing/${record.id}`,
      status: record.status,
      currency: record.currency,
      patient: {
        patientId: record.patient.id,
        firstName: record.patient.firstName,
        lastName: record.patient.lastName,
      },
      sourceType: sourceTypeForRecord(record),
      treatmentId: record.treatmentId ?? "",
      appointmentId: record.appointmentId ?? "",
      issuedAt: toNullableIsoDateTime(record.issuedAt),
      updatedAt: toIsoDateTime(record.updatedAt),
    },
    record,
  );
}

function toBillingDetail(
  record: BillingRecordWithLines,
  canWrite: boolean,
  canReadTreatments: boolean,
): BillingDetail {
  const result = {
    ...toBillingListItem(record),
    createdAt: toIsoDateTime(record.createdAt),
    paidAt: toNullableIsoDateTime(record.paidAt),
    lineItems: record.lineItems
      .sort((first, second) => first.sortOrder - second.sortOrder)
      .map((lineItem) => ({
        billingLineItemId: lineItem.id,
        description: lineItem.description,
        quantity: toLineItemQuantity(lineItem.quantity),
        unitPrice: toMoneyString(lineItem.unitPrice),
        lineTotal: toMoneyString(lineItem.lineTotal),
        sortOrder: lineItem.sortOrder,
      })),
    canWrite,
    canReadTreatments,
  } as BillingDetail;

  result["note"] = record.note ?? "";

  return result;
}

function toBillingFormData(record: BillingRecordWithLines): BillingFormData {
  const result = {
    billingRecordId: record.id,
    patientId: record.patientId,
    treatmentId: record.treatmentId ?? "",
    appointmentId: record.appointmentId ?? "",
    sourceType: sourceTypeForRecord(record),
    discountAmount: toMoneyString(record.discountAmount),
    taxAmount: toMoneyString(record.taxAmount),
    lineItems: record.lineItems
      .sort((first, second) => first.sortOrder - second.sortOrder)
      .map((lineItem) => ({
        description: lineItem.description,
        quantity: toLineItemQuantity(lineItem.quantity),
        unitPrice: toMoneyString(lineItem.unitPrice),
        sortOrder: lineItem.sortOrder,
      })),
  } as BillingFormData;

  result["note"] = record.note ?? "";

  return result;
}

function nullableText(value: string | undefined) {
  return value ?? null;
}

function getChangedBillingFields(
  current: BillingRecordWithLines,
  parsed: UpdateBillingRecordInput,
  source: BillingSource,
): BillingEditableField[] {
  const changedFields: BillingEditableField[] = [];

  if (current.patientId !== source.patientId) changedFields.push("patientId");
  if (sourceTypeForRecord(current) !== parsed.sourceType) {
    changedFields.push("sourceType");
  }
  if ((current.treatmentId ?? undefined) !== (source.treatmentId ?? undefined)) {
    changedFields.push("treatmentId");
  }
  if (
    (current.appointmentId ?? undefined) !==
    (source.appointmentId ?? undefined)
  ) {
    changedFields.push("appointmentId");
  }
  if (toMoneyString(current.discountAmount) !== parsed.discountAmount) {
    changedFields.push("discountAmount");
  }
  if (toMoneyString(current.taxAmount) !== parsed.taxAmount) {
    changedFields.push("taxAmount");
  }
  if ((current.note ?? undefined) !== parsed.note) changedFields.push("note");

  if (current.lineItems.length !== parsed.lineItems.length) {
    changedFields.push("lineItems");
  } else {
    const currentLines = [...current.lineItems].sort(
      (first, second) => first.sortOrder - second.sortOrder,
    );

    for (let index = 0; index < currentLines.length; index += 1) {
      const currentLine = currentLines[index];
      const nextLine = parsed.lineItems[index];

      if (
        !nextLine ||
        currentLine.description !== nextLine.description ||
        toLineItemQuantity(currentLine.quantity) !== nextLine.quantity ||
        toMoneyString(currentLine.unitPrice) !== nextLine.unitPrice
      ) {
        changedFields.push("lineItems");
        break;
      }
    }
  }

  return Array.from(new Set(changedFields));
}

function billingMutationResult(input: {
  access: BillingAccess;
  record: {
    id: string;
    patientId: string;
    treatmentId: string | null;
    appointmentId: string | null;
    status: BillingStatus;
  };
  changed: boolean;
  changedFields: BillingEditableField[];
  previousStatus?: BillingStatus;
}): BillingMutationResult {
  return {
    clinicId: input.access.clinicId,
    actorMembershipId: input.access.membershipId,
    billingRecordId: input.record.id,
    patientId: input.record.patientId,
    treatmentId: input.record.treatmentId,
    appointmentId: input.record.appointmentId,
    changed: input.changed,
    changedFields: input.changedFields,
    previousStatus: input.previousStatus ?? input.record.status,
    newStatus: input.record.status,
  };
}

async function getClinicInvoicePrefix(clinicId: string) {
  const settings = await prisma.clinicSettings.findUnique({
    where: { clinicId },
  });
  const preferences = settings?.billingPreferencesJson;

  if (
    preferences &&
    typeof preferences === "object" &&
    !Array.isArray(preferences) &&
    "invoicePrefix" in preferences &&
    typeof preferences.invoicePrefix === "string" &&
    preferences.invoicePrefix.trim().length > 0
  ) {
    return preferences.invoicePrefix.trim().toUpperCase().slice(0, 16);
  }

  return "BILL";
}

async function generateBillingNumber(clinicId: string) {
  const prefix = await getClinicInvoicePrefix(clinicId);
  const year = new Date().getUTCFullYear();
  const startsWith = `${prefix}-${year}-`;
  const existingCount = await prisma.billingRecord.count({
    where: {
      clinicId,
      billingNumber: { startsWith },
    },
  });

  return `${startsWith}${String(existingCount + 1).padStart(4, "0")}`;
}

function toBillingCreateData(input: {
  access: BillingAccess;
  source: BillingSource;
  parsed: CreateBillingRecordInput;
  billingNumber: string;
  totals: ReturnType<typeof calculateBillingTotals>;
}) {
  return {
    clinicId: input.access.clinicId,
    patientId: input.source.patientId,
    treatmentId: input.source.treatmentId,
    appointmentId: input.source.appointmentId,
    billingNumber: input.billingNumber,
    status: BillingStatus.DRAFT,
    currency: "USD",
    ["subtotalAmount"]: input.totals.subtotalAmount,
    ["discountAmount"]: input.totals.discountAmount,
    ["taxAmount"]: input.totals.taxAmount,
    ["totalAmount"]: input.totals.totalAmount,
    ["amountPaid"]: input.totals.amountPaid,
    balanceDue: input.totals.balanceDue,
    ["note"]: nullableText(input.parsed.note),
    lineItems: {
      create: input.totals.lineItems.map((lineItem) => ({
        clinicId: input.access.clinicId,
        description: lineItem.description,
        quantity: lineItem.quantity,
        unitPrice: lineItem.unitPrice,
        lineTotal: lineItem.lineTotal,
        sortOrder: lineItem.sortOrder,
      })),
    },
  };
}

function toBillingUpdateData(input: {
  source: BillingSource;
  parsed: UpdateBillingRecordInput;
  totals: ReturnType<typeof calculateBillingTotals>;
}) {
  return {
    patientId: input.source.patientId,
    treatmentId: input.source.treatmentId,
    appointmentId: input.source.appointmentId,
    ["subtotalAmount"]: input.totals.subtotalAmount,
    ["discountAmount"]: input.totals.discountAmount,
    ["taxAmount"]: input.totals.taxAmount,
    ["totalAmount"]: input.totals.totalAmount,
    ["amountPaid"]: input.totals.amountPaid,
    balanceDue: input.totals.balanceDue,
    ["note"]: nullableText(input.parsed.note),
  };
}

export async function validateActiveBillingPatient(
  access: BillingAccess,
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
    throw new Error(billingPatientError);
  }

  return patient;
}

export async function validateBillingTreatmentSource({
  access,
  treatmentId,
}: {
  access: BillingAccess;
  treatmentId: string;
}) {
  if (!hasCapability(access.role as StaffRole, "treatments.read")) {
    throw new Error(billingTreatmentError);
  }

  const treatment = await prisma.treatment.findFirst({
    where: {
      id: treatmentId,
      clinicId: access.clinicId,
      status: TreatmentStatus.COMPLETED,
      patient: {
        status: PatientStatus.ACTIVE,
      },
      billingRecord: { is: null },
    },
    select: {
      id: true,
      patientId: true,
      appointmentId: true,
      completedAt: true,
      code: true,
      title: true,
    },
  });

  if (!treatment) {
    throw new Error(billingTreatmentError);
  }

  return treatment;
}

export async function validateBillingAppointmentSource({
  access,
  appointmentId,
  patientId,
}: {
  access: BillingAccess;
  appointmentId: string;
  patientId: string;
}) {
  const appointment = await prisma.appointment.findFirst({
    where: {
      id: appointmentId,
      clinicId: access.clinicId,
      patientId,
      patient: {
        status: PatientStatus.ACTIVE,
      },
      OR: [
        { status: AppointmentStatus.COMPLETED },
        { scheduledStartAt: { lt: new Date() } },
      ],
    },
    select: {
      id: true,
      patientId: true,
      scheduledStartAt: true,
      scheduledEndAt: true,
      status: true,
      reason: true,
    },
  });

  if (!appointment) {
    throw new Error(billingAppointmentError);
  }

  return appointment;
}

export async function resolveBillingSource({
  access,
  patientId,
  treatmentId,
  appointmentId,
}: {
  access: BillingAccess;
  patientId: string;
  treatmentId?: string;
  appointmentId?: string;
}): Promise<BillingSource> {
  await validateActiveBillingPatient(access, patientId);

  if (treatmentId) {
    const treatment = await validateBillingTreatmentSource({
      access,
      treatmentId,
    });

    if (treatment.patientId !== patientId) {
      throw new Error(billingTreatmentError);
    }

    return {
      patientId,
      treatmentId: treatment.id,
      appointmentId: treatment.appointmentId ?? null,
    };
  }

  if (appointmentId) {
    const appointment = await validateBillingAppointmentSource({
      access,
      appointmentId,
      patientId,
    });

    return {
      patientId,
      treatmentId: null,
      appointmentId: appointment.id,
    };
  }

  throw new Error(sourceRequiredError);
}

async function resolveBillingSourceForUpdate({
  access,
  current,
  parsed,
}: {
  access: BillingAccess;
  current: BillingRecordWithLines;
  parsed: UpdateBillingRecordInput;
}): Promise<BillingSource> {
  await validateActiveBillingPatient(access, parsed.patientId);

  if (parsed.treatmentId && current.treatmentId === parsed.treatmentId) {
    if (current.patientId !== parsed.patientId) {
      throw new Error(billingTreatmentError);
    }

    return {
      patientId: parsed.patientId,
      treatmentId: current.treatmentId,
      appointmentId: current.appointmentId,
    };
  }

  return resolveBillingSource({
    access,
    patientId: parsed.patientId,
    treatmentId: parsed.treatmentId,
    appointmentId: parsed.appointmentId,
  });
}

export async function listBillingRecords(input: unknown): Promise<{
  billingRecords: BillingListItem[];
  status: BillingStatus | "";
  query: string;
  sourceType: "TREATMENT" | "APPOINTMENT" | "";
  balance: "OPEN" | "PAID" | "VOID" | "";
  canWrite: boolean;
  resultLimit: 50;
}> {
  const access = await requireCapability("billing.read");
  const parsed = billingListQueryInputSchema.parse(input);
  const zero = new Prisma.Decimal("0.00");
  const queryFilter: Prisma.BillingRecordWhereInput = parsed.query
    ? {
        OR: [
          { billingNumber: { contains: parsed.query, mode: "insensitive" } },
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
  const sourceFilter: Prisma.BillingRecordWhereInput =
    parsed.sourceType === "TREATMENT"
      ? { treatmentId: { not: null } }
      : parsed.sourceType === "APPOINTMENT"
        ? { treatmentId: null, appointmentId: { not: null } }
        : {};
  const balanceFilter: Prisma.BillingRecordWhereInput =
    parsed.balance === "OPEN"
      ? { balanceDue: { gt: zero }, status: { not: BillingStatus.VOID } }
      : parsed.balance === "PAID"
        ? { status: BillingStatus.PAID, balanceDue: zero }
        : parsed.balance === "VOID"
          ? { status: BillingStatus.VOID }
          : {};

  const billingRecords = await prisma.billingRecord.findMany({
    where: {
      clinicId: access.clinicId,
      status: parsed.status,
      ...sourceFilter,
      ...balanceFilter,
      ...queryFilter,
    },
    orderBy: [{ updatedAt: "desc" }, { billingNumber: "asc" }],
    take: 50,
    include: {
      patient: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
        },
      },
    },
  });

  return {
    billingRecords: billingRecords.map(toBillingListItem),
    status: parsed.status ?? "",
    query: parsed.query ?? "",
    sourceType: parsed.sourceType ?? "",
    balance: parsed.balance ?? "",
    canWrite: hasCapability(access.role as StaffRole, "billing.write"),
    resultLimit: 50,
  };
}

export async function getBillingRecordDetail(
  billingRecordId: string,
): Promise<BillingDetail> {
  const access = await requireCapability("billing.read");
  const billingRecord = await prisma.billingRecord.findFirst({
    where: {
      id: billingRecordId,
      clinicId: access.clinicId,
    },
    include: {
      patient: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
        },
      },
      lineItems: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!billingRecord) {
    throw new Error(billingAccessError);
  }

  return toBillingDetail(
    billingRecord,
    hasCapability(access.role as StaffRole, "billing.write"),
    hasCapability(access.role as StaffRole, "treatments.read"),
  );
}

export async function getPatientBillingHistory(
  patientId: string,
): Promise<PatientBillingHistory> {
  const access = await requireCapability("billing.read");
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
    throw new Error(billingAccessError);
  }

  const zero = new Prisma.Decimal("0.00");
  const [openBillingRecords, recentBillingRecords] = await Promise.all([
    prisma.billingRecord.findMany({
      where: {
        clinicId: access.clinicId,
        patientId,
        status: { not: BillingStatus.VOID },
        balanceDue: { gt: zero },
      },
      orderBy: [{ updatedAt: "desc" }, { billingNumber: "asc" }],
      take: 5,
      include: {
        patient: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    }),
    prisma.billingRecord.findMany({
      where: {
        clinicId: access.clinicId,
        patientId,
      },
      orderBy: [{ updatedAt: "desc" }, { billingNumber: "asc" }],
      take: 5,
      include: {
        patient: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    }),
  ]);

  return {
    open: openBillingRecords.map(toBillingListItem),
    recent: recentBillingRecords.map(toBillingListItem),
    canWrite: hasCapability(access.role as StaffRole, "billing.write"),
  };
}

export async function getTreatmentBillingContext(
  treatmentId: string,
): Promise<LinkedTreatmentBillingContext> {
  const access = await requireCapability("billing.read");

  if (!hasCapability(access.role as StaffRole, "treatments.read")) {
    throw new Error(billingAccessError);
  }

  const treatment = await prisma.treatment.findFirst({
    where: {
      id: treatmentId,
      clinicId: access.clinicId,
    },
    select: {
      id: true,
      patientId: true,
      status: true,
      patient: {
        select: {
          status: true,
        },
      },
      billingRecord: {
        include: {
          patient: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      },
    },
  });

  if (!treatment) {
    throw new Error(billingAccessError);
  }

  const canWrite = hasCapability(access.role as StaffRole, "billing.write");
  const existingBillingRecord = treatment.billingRecord
    ? toBillingListItem(treatment.billingRecord)
    : null;
  const createHref =
    canWrite &&
    treatment.status === TreatmentStatus.COMPLETED &&
    treatment.patient.status === PatientStatus.ACTIVE &&
    !existingBillingRecord
      ? `/billing/new?patientId=${treatment.patientId}&treatmentId=${treatment.id}`
      : null;

  return {
    existingBillingRecord,
    createHref,
    canWrite,
  };
}

export async function getAppointmentBillingContext(
  appointmentId: string,
): Promise<LinkedAppointmentBillingContext> {
  const access = await requireCapability("billing.read");
  const appointment = await prisma.appointment.findFirst({
    where: {
      id: appointmentId,
      clinicId: access.clinicId,
    },
    select: {
      id: true,
      patientId: true,
      scheduledStartAt: true,
      status: true,
      patient: {
        select: {
          status: true,
        },
      },
      treatments: {
        where: {
          status: TreatmentStatus.COMPLETED,
        },
        select: {
          id: true,
        },
        take: 1,
      },
      billingRecords: {
        orderBy: [{ updatedAt: "desc" }, { billingNumber: "asc" }],
        include: {
          patient: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      },
    },
  });

  if (!appointment) {
    throw new Error(billingAccessError);
  }

  const canWrite = hasCapability(access.role as StaffRole, "billing.write");
  const hasAppointmentOnlyBilling = appointment.billingRecords.some(
    (billingRecord) => !billingRecord.treatmentId,
  );
  const appointmentIsEligible =
    appointment.status === AppointmentStatus.COMPLETED ||
    appointment.scheduledStartAt < new Date();
  const appointmentOnlyBillingIsValid =
    appointment.treatments.length === 0 && !hasAppointmentOnlyBilling;
  const createHref =
    canWrite &&
    appointment.patient.status === PatientStatus.ACTIVE &&
    appointmentIsEligible &&
    appointmentOnlyBillingIsValid
      ? `/billing/new?patientId=${appointment.patientId}&appointmentId=${appointment.id}`
      : null;

  return {
    billingRecords: appointment.billingRecords.map(toBillingListItem),
    createHref,
    canWrite,
  };
}

export async function getBillingFormOptions(defaults?: {
  patientId?: string;
  treatmentId?: string;
  appointmentId?: string;
}): Promise<BillingFormOptions> {
  const access = await requireCapability("billing.write");
  const canReadTreatments = hasCapability(
    access.role as StaffRole,
    "treatments.read",
  );

  if (defaults?.patientId) {
    await validateActiveBillingPatient(access, defaults.patientId);
  }

  if (defaults?.treatmentId) {
    await validateBillingTreatmentSource({
      access,
      treatmentId: defaults.treatmentId,
    });
  }

  if (defaults?.appointmentId && defaults.patientId) {
    await validateBillingAppointmentSource({
      access,
      appointmentId: defaults.appointmentId,
      patientId: defaults.patientId,
    });
  }

  const now = new Date();
  const [patients, treatments, appointments] = await Promise.all([
    prisma.patient.findMany({
      where: {
        clinicId: access.clinicId,
        status: PatientStatus.ACTIVE,
      },
      orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
      select: {
        id: true,
        firstName: true,
        lastName: true,
      },
    }),
    canReadTreatments
      ? prisma.treatment.findMany({
          where: {
            clinicId: access.clinicId,
            status: TreatmentStatus.COMPLETED,
            patient: { status: PatientStatus.ACTIVE },
            billingRecord: { is: null },
          },
          orderBy: [{ completedAt: "desc" }, { updatedAt: "desc" }],
          take: 100,
          select: {
            id: true,
            patientId: true,
            appointmentId: true,
            title: true,
            code: true,
            completedAt: true,
          },
        })
      : Promise.resolve([]),
    prisma.appointment.findMany({
      where: {
        clinicId: access.clinicId,
        patient: { status: PatientStatus.ACTIVE },
        OR: [
          { status: AppointmentStatus.COMPLETED },
          { scheduledStartAt: { lt: now } },
        ],
      },
      orderBy: [{ scheduledStartAt: "desc" }],
      take: 100,
      select: {
        id: true,
        patientId: true,
        scheduledStartAt: true,
        scheduledEndAt: true,
        status: true,
        reason: true,
      },
    }),
  ]);

  return {
    patients: patients.map((patient) => ({
      patientId: patient.id,
      firstName: patient.firstName,
      lastName: patient.lastName,
    })),
    treatments: treatments.map((treatment) => ({
      treatmentId: treatment.id,
      patientId: treatment.patientId,
      appointmentId: treatment.appointmentId ?? "",
      title: treatment.title,
      code: treatment.code ?? "",
      completedAt: toNullableIsoDateTime(treatment.completedAt),
    })),
    appointments: appointments.map((appointment) => ({
      appointmentId: appointment.id,
      patientId: appointment.patientId,
      scheduledStartAt: toIsoDateTime(appointment.scheduledStartAt),
      scheduledEndAt: toIsoDateTime(appointment.scheduledEndAt),
      status: appointment.status,
      reason: appointment.reason,
    })),
    defaults: {
      patientId: defaults?.patientId ?? "",
      treatmentId: canReadTreatments ? (defaults?.treatmentId ?? "") : "",
      appointmentId: defaults?.appointmentId ?? "",
    },
  };
}

export async function getBillingRecordFormData(
  billingRecordId: string,
): Promise<BillingFormData> {
  const access = await requireCapability("billing.write");
  const billingRecord = await prisma.billingRecord.findFirst({
    where: {
      id: billingRecordId,
      clinicId: access.clinicId,
    },
    include: {
      patient: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
        },
      },
      lineItems: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!billingRecord) {
    throw new Error(billingAccessError);
  }

  if (!canEditBillingRecord(billingRecord.status)) {
    throw new Error(draftEditError);
  }

  if (
    billingRecord.treatmentId &&
    !hasCapability(access.role as StaffRole, "treatments.read")
  ) {
    throw new Error(billingAccessError);
  }

  return toBillingFormData(billingRecord);
}

export async function createBillingRecord(
  input: unknown,
): Promise<BillingMutationResult> {
  const access = await requireCapability("billing.write");
  const parsed = createBillingRecordInputSchema.parse(input);
  const source = await resolveBillingSource({
    access,
    patientId: parsed.patientId,
    treatmentId: parsed.sourceType === "TREATMENT" ? parsed.treatmentId : undefined,
    appointmentId:
      parsed.sourceType === "APPOINTMENT" ? parsed.appointmentId : undefined,
  });
  const totals = calculateBillingTotals({
    lineItems: parsed.lineItems,
    discountAmount: parsed.discountAmount,
    taxAmount: parsed.taxAmount,
    ["amountPaid"]: parsed.amountPaid,
  });
  const billingNumber = await generateBillingNumber(access.clinicId);
  const billingRecord = await prisma.billingRecord.create({
    data: toBillingCreateData({
      access,
      source,
      parsed,
      billingNumber,
      totals,
    }),
    select: {
      id: true,
      patientId: true,
      treatmentId: true,
      appointmentId: true,
      status: true,
    },
  });

  return billingMutationResult({
    access,
    record: billingRecord,
    changed: true,
    changedFields: [...billingEditableFields],
  });
}

export async function updateBillingRecord(
  input: unknown,
): Promise<BillingMutationResult> {
  const access = await requireCapability("billing.write");
  const parsed = updateBillingRecordInputSchema.parse(input);
  const currentBillingRecord = await prisma.billingRecord.findFirst({
    where: {
      id: parsed.billingRecordId,
      clinicId: access.clinicId,
    },
    include: {
      patient: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
        },
      },
      lineItems: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!currentBillingRecord) {
    throw new Error(billingAccessError);
  }

  if (!canEditBillingRecord(currentBillingRecord.status)) {
    throw new Error(draftEditError);
  }

  const source = await resolveBillingSourceForUpdate({
    access,
    current: currentBillingRecord,
    parsed,
  });
  const totals = calculateBillingTotals({
    lineItems: parsed.lineItems,
    discountAmount: parsed.discountAmount,
    taxAmount: parsed.taxAmount,
    ["amountPaid"]: parsed.amountPaid,
  });
  const changedFields = getChangedBillingFields(
    currentBillingRecord,
    parsed,
    source,
  );

  if (changedFields.length > 0) {
    await prisma.$transaction(async (tx) => {
      await tx.billingLineItem.deleteMany({
        where: {
          clinicId: access.clinicId,
          billingRecordId: currentBillingRecord.id,
        },
      });
      await tx.billingRecord.update({
        where: { id: currentBillingRecord.id },
        data: {
          ...toBillingUpdateData({ source, parsed, totals }),
          lineItems: {
            create: totals.lineItems.map((lineItem) => ({
              clinicId: access.clinicId,
              description: lineItem.description,
              quantity: lineItem.quantity,
              unitPrice: lineItem.unitPrice,
              lineTotal: lineItem.lineTotal,
              sortOrder: lineItem.sortOrder,
            })),
          },
        },
        select: { id: true },
      });
    });
  }

  return billingMutationResult({
    access,
    record: {
      id: currentBillingRecord.id,
      patientId: source.patientId,
      treatmentId: source.treatmentId,
      appointmentId: source.appointmentId,
      status: currentBillingRecord.status,
    },
    changed: changedFields.length > 0,
    changedFields,
  });
}

export async function issueBillingRecord(
  input: unknown,
): Promise<BillingMutationResult> {
  const access = await requireCapability("billing.write");
  const parsed = issueBillingRecordInputSchema.parse(input);
  const currentBillingRecord = await prisma.billingRecord.findFirst({
    where: {
      id: parsed.billingRecordId,
      clinicId: access.clinicId,
    },
    select: {
      id: true,
      patientId: true,
      treatmentId: true,
      appointmentId: true,
      status: true,
    },
  });

  if (!currentBillingRecord) {
    throw new Error(billingAccessError);
  }

  if (currentBillingRecord.status !== BillingStatus.DRAFT) {
    throw new Error(issueError);
  }

  await prisma.billingRecord.update({
    where: { id: currentBillingRecord.id },
    data: {
      status: BillingStatus.ISSUED,
      issuedAt: new Date(),
    },
    select: { id: true },
  });

  return billingMutationResult({
    access,
    record: {
      ...currentBillingRecord,
      status: BillingStatus.ISSUED,
    },
    changed: true,
    changedFields: [],
    previousStatus: currentBillingRecord.status,
  });
}

export async function updateBillingPayment(
  input: unknown,
): Promise<BillingPaymentMutationResult> {
  const access = await requireCapability("billing.write");
  const parsed = updateBillingPaymentInputSchema.parse(input);
  const currentBillingRecord = await prisma.billingRecord.findFirst({
    where: {
      id: parsed.billingRecordId,
      clinicId: access.clinicId,
    },
    include: {
      lineItems: true,
    },
  });

  if (!currentBillingRecord) {
    throw new Error(billingAccessError);
  }

  if (!canUpdateBillingPayment(currentBillingRecord.status)) {
    throw new Error(paymentUpdateError);
  }

  const totals = calculateBillingTotals({
    lineItems: currentBillingRecord.lineItems.map((lineItem) => ({
      description: lineItem.description,
      quantity: toLineItemQuantity(lineItem.quantity),
      unitPrice: toMoneyString(lineItem.unitPrice),
      sortOrder: lineItem.sortOrder,
    })),
    discountAmount: toMoneyString(currentBillingRecord.discountAmount),
    taxAmount: toMoneyString(currentBillingRecord.taxAmount),
    ["amountPaid"]: parsed.amountPaid,
  });
  const nextStatus = getPaymentStatus({
    currentStatus: currentBillingRecord.status,
    ["totalAmount"]: totals.totalAmount,
    ["amountPaid"]: totals.amountPaid,
  });
  const nextPaidAt =
    nextStatus === BillingStatus.PAID ? (parsed.paidAt ?? new Date()) : parsed.paidAt;
  const changed =
    toMoneyString(currentBillingRecord.amountPaid) !== parsed.amountPaid ||
    currentBillingRecord.status !== nextStatus ||
    Boolean(
      parsed.paidAt &&
        currentBillingRecord.paidAt?.getTime() !== parsed.paidAt.getTime(),
    );

  if (changed) {
    await prisma.billingRecord.update({
      where: { id: currentBillingRecord.id },
      data: {
        ["amountPaid"]: totals.amountPaid,
        balanceDue: totals.balanceDue,
        status: nextStatus,
        paidAt: nextPaidAt ?? currentBillingRecord.paidAt,
      },
      select: { id: true },
    });
  }

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.membershipId,
    billingRecordId: currentBillingRecord.id,
    patientId: currentBillingRecord.patientId,
    treatmentId: currentBillingRecord.treatmentId,
    appointmentId: currentBillingRecord.appointmentId,
    changed,
    changedFields: ["amountPaid", "balanceDue", "paidAt", "status"],
    previousStatus: currentBillingRecord.status,
    newStatus: nextStatus,
  };
}

export async function voidBillingRecord(
  input: unknown,
): Promise<BillingMutationResult> {
  const access = await requireCapability("billing.write");
  const parsed = voidBillingRecordInputSchema.parse(input);
  const currentBillingRecord = await prisma.billingRecord.findFirst({
    where: {
      id: parsed.billingRecordId,
      clinicId: access.clinicId,
    },
    select: {
      id: true,
      patientId: true,
      treatmentId: true,
      appointmentId: true,
      status: true,
    },
  });

  if (!currentBillingRecord) {
    throw new Error(billingAccessError);
  }

  if (
    currentBillingRecord.status !== BillingStatus.DRAFT &&
    currentBillingRecord.status !== BillingStatus.ISSUED &&
    currentBillingRecord.status !== BillingStatus.PARTIALLY_PAID
  ) {
    throw new Error(voidError);
  }

  await prisma.billingRecord.update({
    where: { id: currentBillingRecord.id },
    data: {
      status: BillingStatus.VOID,
    },
    select: { id: true },
  });

  return billingMutationResult({
    access,
    record: {
      ...currentBillingRecord,
      status: BillingStatus.VOID,
    },
    changed: true,
    changedFields: [],
    previousStatus: currentBillingRecord.status,
  });
}
