import "server-only";

import {
  AppointmentStatus,
  PatientStatus,
  TreatmentStatus,
  type AiArtifactType,
} from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { getAiArtifactTypeLabel } from "@/lib/ai/prompt-templates";

type BuildAiDraftContextInput = {
  clinicId: string;
  patientId?: string;
  appointmentId?: string;
  treatmentId?: string;
  artifactType: AiArtifactType;
  purpose?: string;
};

export type AiDraftContext = {
  inputSummary: string;
  sanitizedPromptSnapshot: string;
  contextBlocks: string[];
  linkedEntityIds: {
    patientId: string | null;
    appointmentId: string | null;
    treatmentId: string | null;
  };
};

const aiContextAccessError =
  "Unable to assemble AI draft context for the current clinic.";

function patientContextLabel(status: PatientStatus) {
  return status === PatientStatus.ACTIVE
    ? "active demo patient"
    : "archived demo patient";
}

function appointmentContextLabel(status: AppointmentStatus) {
  switch (status) {
    case AppointmentStatus.COMPLETED:
      return "completed appointment context";
    case AppointmentStatus.CANCELLED:
    case AppointmentStatus.NO_SHOW:
      return "closed appointment context";
    case AppointmentStatus.CHECKED_IN:
      return "in-progress appointment context";
    case AppointmentStatus.CONFIRMED:
    case AppointmentStatus.SCHEDULED:
      return "upcoming appointment context";
  }
}

function treatmentContextLabel(status: TreatmentStatus) {
  switch (status) {
    case TreatmentStatus.COMPLETED:
      return "completed treatment context";
    case TreatmentStatus.CANCELLED:
      return "closed treatment context";
    case TreatmentStatus.IN_PROGRESS:
      return "in-progress treatment context";
    case TreatmentStatus.PLANNED:
      return "planned treatment context";
  }
}

function safePurposeLabel(purpose?: string) {
  return purpose?.trim() ? "bounded staff purpose provided" : "standard purpose";
}

export async function buildAiDraftContext(
  input: BuildAiDraftContextInput,
): Promise<AiDraftContext> {
  const labels: string[] = [getAiArtifactTypeLabel(input.artifactType)];
  const contextBlocks: string[] = [
    `Draft type: ${getAiArtifactTypeLabel(input.artifactType)}`,
    `Purpose category: ${safePurposeLabel(input.purpose)}`,
  ];
  let linkedPatientId: string | null = input.patientId ?? null;
  let linkedAppointmentId: string | null = input.appointmentId ?? null;
  let linkedTreatmentId: string | null = input.treatmentId ?? null;

  if (input.patientId) {
    const patient = await prisma.patient.findFirst({
      where: {
        id: input.patientId,
        clinicId: input.clinicId,
      },
      select: {
        id: true,
        status: true,
      },
    });

    if (!patient) {
      throw new Error(aiContextAccessError);
    }

    linkedPatientId = patient.id;
    const label = patientContextLabel(patient.status);
    labels.push(label);
    contextBlocks.push(`Patient context: ${label}`);
  }

  if (input.appointmentId) {
    const appointment = await prisma.appointment.findFirst({
      where: {
        id: input.appointmentId,
        clinicId: input.clinicId,
      },
      select: {
        id: true,
        patientId: true,
        status: true,
      },
    });

    if (!appointment || (linkedPatientId && appointment.patientId !== linkedPatientId)) {
      throw new Error(aiContextAccessError);
    }

    linkedAppointmentId = appointment.id;
    linkedPatientId = linkedPatientId ?? appointment.patientId;
    const label = appointmentContextLabel(appointment.status);
    labels.push(label);
    contextBlocks.push(`Appointment context: ${label}`);
  }

  if (input.treatmentId) {
    const treatment = await prisma.treatment.findFirst({
      where: {
        id: input.treatmentId,
        clinicId: input.clinicId,
      },
      select: {
        id: true,
        patientId: true,
        appointmentId: true,
        status: true,
      },
    });

    if (
      !treatment ||
      (linkedPatientId && treatment.patientId !== linkedPatientId) ||
      (linkedAppointmentId && treatment.appointmentId !== linkedAppointmentId)
    ) {
      throw new Error(aiContextAccessError);
    }

    linkedTreatmentId = treatment.id;
    linkedPatientId = linkedPatientId ?? treatment.patientId;
    linkedAppointmentId = linkedAppointmentId ?? treatment.appointmentId;
    const label = treatmentContextLabel(treatment.status);
    labels.push(label);
    contextBlocks.push(`Treatment context: ${label}`);
  }

  if (!linkedPatientId && !linkedAppointmentId && !linkedTreatmentId) {
    labels.push("no linked clinic record context");
    contextBlocks.push("Linked context: none");
  }

  const sanitizedPromptSnapshot = [
    "ai-draft-template-v1",
    `type=${input.artifactType}`,
    `context=${labels.slice(1).join("|") || "none"}`,
    `purpose=${safePurposeLabel(input.purpose)}`,
  ].join(";");

  return {
    inputSummary: `AI draft context: ${labels.join("; ")}`,
    sanitizedPromptSnapshot,
    contextBlocks,
    linkedEntityIds: {
      patientId: linkedPatientId,
      appointmentId: linkedAppointmentId,
      treatmentId: linkedTreatmentId,
    },
  };
}
