import "server-only";

import { PatientSex, PatientStatus, type Prisma } from "@prisma/client";

import {
  getCapabilitiesForRole,
  hasCapability,
  type StaffRole,
} from "@/lib/auth/capabilities";
import { requireCapability } from "@/lib/auth/require-capability";
import { prisma } from "@/lib/db/prisma";
import {
  archivePatientInputSchema,
  createPatientInputSchema,
  patientSearchInputSchema,
  updatePatientInputSchema,
  type CreatePatientInput,
  type UpdatePatientInput,
} from "@/lib/validations/patient";

const patientAccessError =
  "Unable to access the requested patient for the current clinic.";

const patientEditableFields = [
  "firstName",
  "lastName",
  "dateOfBirth",
  "sex",
  "phone",
  "email",
  "addressLine1",
  "addressLine2",
  "city",
  "stateOrRegion",
  "postalCode",
  "externalReference",
  "notes",
] as const;

type PatientEditableField = (typeof patientEditableFields)[number];

type PatientEditableData = {
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  sex: PatientSex;
  phone: string | null;
  email: string | null;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  stateOrRegion: string;
  postalCode: string;
  externalReference: string | null;
  notes: string | null;
};

type PatientMutationRecord = {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  sex: PatientSex;
  phone: string | null;
  email: string | null;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  stateOrRegion: string;
  postalCode: string;
  externalReference: string | null;
  notes: string | null;
  status: PatientStatus;
};

export type PatientListItem = {
  patientId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  phone: string;
  email: string;
  status: PatientStatus;
  externalReference: string;
  updatedAt: string;
};

export type PatientDetail = PatientListItem & {
  sex: PatientSex;
  addressLine1: string;
  addressLine2: string;
  city: string;
  stateOrRegion: string;
  postalCode: string;
  notes: string;
  archivedAt: string | null;
  createdAt: string;
  canWrite: boolean;
};

export type PatientFormData = {
  patientId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  sex: PatientSex;
  phone: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  stateOrRegion: string;
  postalCode: string;
  externalReference: string;
  notes: string;
};

export type CreatePatientResult = {
  clinicId: string;
  actorMembershipId: string;
  patientId: string;
  changed: true;
  changedFields: PatientEditableField[];
};

export type UpdatePatientResult = {
  clinicId: string;
  actorMembershipId: string;
  patientId: string;
  changed: boolean;
  changedFields: PatientEditableField[];
};

export type ArchivePatientResult = {
  clinicId: string;
  actorMembershipId: string;
  patientId: string;
  changed: boolean;
  previousStatus: PatientStatus;
  newStatus: PatientStatus;
};

const patientListSelect = {
  id: true,
  firstName: true,
  lastName: true,
  dateOfBirth: true,
  phone: true,
  email: true,
  status: true,
  externalReference: true,
  updatedAt: true,
} satisfies Prisma.PatientSelect;

const patientDetailSelect = {
  ...patientListSelect,
  sex: true,
  addressLine1: true,
  addressLine2: true,
  city: true,
  stateOrRegion: true,
  postalCode: true,
  notes: true,
  archivedAt: true,
  createdAt: true,
} satisfies Prisma.PatientSelect;

const patientFormSelect = {
  id: true,
  firstName: true,
  lastName: true,
  dateOfBirth: true,
  sex: true,
  phone: true,
  email: true,
  addressLine1: true,
  addressLine2: true,
  city: true,
  stateOrRegion: true,
  postalCode: true,
  externalReference: true,
  notes: true,
  status: true,
} satisfies Prisma.PatientSelect;

function toIsoDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function toIsoDateTime(value: Date): string {
  return value.toISOString();
}

function toNullableIsoDateTime(value: Date | null): string | null {
  return value ? toIsoDateTime(value) : null;
}

function parseDateOfBirth(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

function toOptionalString(value: string | undefined): string | null {
  return value ?? null;
}

function toPatientListItem(patient: {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  phone: string | null;
  email: string | null;
  status: PatientStatus;
  externalReference: string | null;
  updatedAt: Date;
}): PatientListItem {
  return {
    patientId: patient.id,
    firstName: patient.firstName,
    lastName: patient.lastName,
    dateOfBirth: toIsoDate(patient.dateOfBirth),
    phone: patient.phone ?? "",
    email: patient.email ?? "",
    status: patient.status,
    externalReference: patient.externalReference ?? "",
    updatedAt: toIsoDateTime(patient.updatedAt),
  };
}

function toPatientFormData(patient: PatientMutationRecord): PatientFormData {
  return {
    patientId: patient.id,
    firstName: patient.firstName,
    lastName: patient.lastName,
    dateOfBirth: toIsoDate(patient.dateOfBirth),
    sex: patient.sex,
    phone: patient.phone ?? "",
    email: patient.email ?? "",
    addressLine1: patient.addressLine1,
    addressLine2: patient.addressLine2 ?? "",
    city: patient.city,
    stateOrRegion: patient.stateOrRegion,
    postalCode: patient.postalCode,
    externalReference: patient.externalReference ?? "",
    notes: patient.notes ?? "",
  };
}

function toPatientData(
  parsed: CreatePatientInput | UpdatePatientInput,
): PatientEditableData {
  return {
    firstName: parsed.firstName,
    lastName: parsed.lastName,
    dateOfBirth: parseDateOfBirth(parsed.dateOfBirth),
    sex: parsed.sex,
    phone: toOptionalString(parsed.phone),
    email: toOptionalString(parsed.email),
    addressLine1: parsed.addressLine1,
    addressLine2: toOptionalString(parsed.addressLine2),
    city: parsed.city,
    stateOrRegion: parsed.stateOrRegion,
    postalCode: parsed.postalCode,
    externalReference: toOptionalString(parsed.externalReference),
    notes: toOptionalString(parsed.notes),
  };
}

function getChangedPatientFields(
  current: PatientMutationRecord,
  parsed: UpdatePatientInput,
): PatientEditableField[] {
  const changedFields: PatientEditableField[] = [];

  if (current.firstName !== parsed.firstName) changedFields.push("firstName");
  if (current.lastName !== parsed.lastName) changedFields.push("lastName");
  if (toIsoDate(current.dateOfBirth) !== parsed.dateOfBirth) {
    changedFields.push("dateOfBirth");
  }
  if (current.sex !== parsed.sex) changedFields.push("sex");
  if ((current.phone ?? undefined) !== parsed.phone) changedFields.push("phone");
  if ((current.email ?? undefined) !== parsed.email) changedFields.push("email");
  if (current.addressLine1 !== parsed.addressLine1) {
    changedFields.push("addressLine1");
  }
  if ((current.addressLine2 ?? undefined) !== parsed.addressLine2) {
    changedFields.push("addressLine2");
  }
  if (current.city !== parsed.city) changedFields.push("city");
  if (current.stateOrRegion !== parsed.stateOrRegion) {
    changedFields.push("stateOrRegion");
  }
  if (current.postalCode !== parsed.postalCode) {
    changedFields.push("postalCode");
  }
  if ((current.externalReference ?? undefined) !== parsed.externalReference) {
    changedFields.push("externalReference");
  }
  if ((current.notes ?? undefined) !== parsed.notes) changedFields.push("notes");

  return changedFields;
}

export async function listPatients(input: unknown): Promise<{
  patients: PatientListItem[];
  query: string;
  includeArchived: boolean;
  canWrite: boolean;
  resultLimit: 50;
}> {
  const access = await requireCapability("patients.read");
  const { query = "", includeArchived } = patientSearchInputSchema.parse(input);
  const canWrite = hasCapability(
    access.role as StaffRole,
    "patients.write",
  );

  const searchFilter: Prisma.PatientWhereInput = query
    ? {
        OR: [
          { firstName: { contains: query, mode: "insensitive" } },
          { lastName: { contains: query, mode: "insensitive" } },
          { email: { contains: query, mode: "insensitive" } },
          { phone: { contains: query, mode: "insensitive" } },
          { externalReference: { contains: query, mode: "insensitive" } },
        ],
      }
    : {};

  const patients = await prisma.patient.findMany({
    where: {
      clinicId: access.clinicId,
      status: includeArchived ? undefined : PatientStatus.ACTIVE,
      ...searchFilter,
    },
    orderBy: [
      { updatedAt: "desc" },
      { lastName: "asc" },
      { firstName: "asc" },
    ],
    take: 50,
    select: patientListSelect,
  });

  return {
    patients: patients.map(toPatientListItem),
    query,
    includeArchived,
    canWrite,
    resultLimit: 50,
  };
}

export async function getPatientDetail(patientId: string): Promise<PatientDetail> {
  const access = await requireCapability("patients.read");
  const capabilities = getCapabilitiesForRole(access.role as StaffRole);

  const patient = await prisma.patient.findFirst({
    where: {
      id: patientId,
      clinicId: access.clinicId,
    },
    select: patientDetailSelect,
  });

  if (!patient) {
    throw new Error(patientAccessError);
  }

  return {
    ...toPatientListItem(patient),
    sex: patient.sex,
    addressLine1: patient.addressLine1,
    addressLine2: patient.addressLine2 ?? "",
    city: patient.city,
    stateOrRegion: patient.stateOrRegion,
    postalCode: patient.postalCode,
    notes: patient.notes ?? "",
    archivedAt: toNullableIsoDateTime(patient.archivedAt),
    createdAt: toIsoDateTime(patient.createdAt),
    canWrite: capabilities.includes("patients.write"),
  };
}

export async function getPatientFormData(
  patientId: string,
): Promise<PatientFormData> {
  const access = await requireCapability("patients.write");

  const patient = await prisma.patient.findFirst({
    where: {
      id: patientId,
      clinicId: access.clinicId,
    },
    select: patientFormSelect,
  });

  if (!patient || patient.status === PatientStatus.ARCHIVED) {
    throw new Error(patientAccessError);
  }

  return toPatientFormData(patient);
}

export async function createPatient(
  input: unknown,
): Promise<CreatePatientResult> {
  const access = await requireCapability("patients.write");
  const parsed = createPatientInputSchema.parse(input);

  const patient = await prisma.patient.create({
    data: {
      clinicId: access.clinicId,
      status: PatientStatus.ACTIVE,
      ...toPatientData(parsed),
    },
    select: {
      id: true,
    },
  });

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.membershipId,
    patientId: patient.id,
    changed: true,
    changedFields: [...patientEditableFields],
  };
}

export async function updatePatient(
  input: unknown,
): Promise<UpdatePatientResult> {
  const access = await requireCapability("patients.write");
  const parsed = updatePatientInputSchema.parse(input);

  const currentPatient = await prisma.patient.findFirst({
    where: {
      id: parsed.patientId,
      clinicId: access.clinicId,
    },
    select: patientFormSelect,
  });

  if (!currentPatient || currentPatient.status === PatientStatus.ARCHIVED) {
    throw new Error(patientAccessError);
  }

  const changedFields = getChangedPatientFields(currentPatient, parsed);

  if (changedFields.length > 0) {
    await prisma.patient.updateMany({
      where: {
        id: parsed.patientId,
        clinicId: access.clinicId,
      },
      data: toPatientData(parsed),
    });
  }

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.membershipId,
    patientId: currentPatient.id,
    changed: changedFields.length > 0,
    changedFields,
  };
}

export async function archivePatient(
  input: unknown,
): Promise<ArchivePatientResult> {
  const access = await requireCapability("patients.write");
  const parsed = archivePatientInputSchema.parse(input);

  const currentPatient = await prisma.patient.findFirst({
    where: {
      id: parsed.patientId,
      clinicId: access.clinicId,
    },
    select: {
      id: true,
      status: true,
    },
  });

  if (!currentPatient) {
    throw new Error(patientAccessError);
  }

  if (currentPatient.status !== PatientStatus.ARCHIVED) {
    await prisma.patient.updateMany({
      where: {
        id: parsed.patientId,
        clinicId: access.clinicId,
      },
      data: {
        status: PatientStatus.ARCHIVED,
        archivedAt: new Date(),
      },
    });
  }

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.membershipId,
    patientId: currentPatient.id,
    changed: currentPatient.status !== PatientStatus.ARCHIVED,
    previousStatus: currentPatient.status,
    newStatus: PatientStatus.ARCHIVED,
  };
}
