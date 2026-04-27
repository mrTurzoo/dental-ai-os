import { PrismaPg } from "@prisma/adapter-pg";
import {
  AiArtifactStatus,
  AiArtifactType,
  AppointmentStatus,
  BillingStatus,
  Prisma,
  PrismaClient,
  MembershipStatus,
  PatientSex,
  PatientStatus,
  Role,
  TreatmentStatus,
} from "@prisma/client";

const defaultDatabaseUrl =
  "postgresql://postgres:postgres@localhost:5432/dental_ai_os?schema=public";

const connectionString = process.env.DATABASE_URL ?? defaultDatabaseUrl;

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const demoClinicSlug = "demo-smile-dental";
const demoClinicEmail = "hello@demo-smile-dental.local";
const demoOwnerEmail = "owner@demo-smile-dental.local";

const demoStaffMembers = [
  {
    email: "dentist@demo-smile-dental.local",
    fullName: "Dr. Blake Demo",
    role: Role.DENTIST,
    status: MembershipStatus.ACTIVE,
    jobTitle: "Demo Associate Dentist",
  },
  {
    email: "reception@demo-smile-dental.local",
    fullName: "Casey Demo",
    role: Role.RECEPTIONIST,
    status: MembershipStatus.ACTIVE,
    jobTitle: "Demo Front Desk Coordinator",
  },
  {
    email: "assistant@demo-smile-dental.local",
    fullName: "Riley Demo",
    role: Role.DENTAL_ASSISTANT,
    status: MembershipStatus.ACTIVE,
    jobTitle: "Demo Dental Assistant",
  },
  {
    email: "billing-admin@demo-smile-dental.local",
    fullName: "Morgan Demo",
    role: Role.BILLING_ADMIN,
    status: MembershipStatus.ACTIVE,
    jobTitle: "Demo Billing Administrator",
  },
];

const demoPatients = [
  {
    externalReference: "DEMO-PT-001",
    firstName: "Lina",
    lastName: "Demochart",
    dateOfBirth: new Date("1988-04-12T00:00:00.000Z"),
    sex: PatientSex.FEMALE,
    phone: "+1-555-0101",
    email: "lina.demochart@demo-smile-dental.local",
    addressLine1: "101 Demo Patient Way",
    addressLine2: "Unit A",
    city: "Fiction Falls",
    stateOrRegion: "MA",
    postalCode: "02135",
    status: PatientStatus.ACTIVE,
    archivedAt: null,
    notes: "Synthetic profile for active patient directory workflow checks.",
  },
  {
    externalReference: "DEMO-PT-002",
    firstName: "Owen",
    lastName: "Mockwell",
    dateOfBirth: new Date("1979-09-23T00:00:00.000Z"),
    sex: PatientSex.MALE,
    phone: "+1-555-0102",
    email: "owen.mockwell@demo-smile-dental.local",
    addressLine1: "202 Sample Street",
    addressLine2: null,
    city: "Example Grove",
    stateOrRegion: "MA",
    postalCode: "02136",
    status: PatientStatus.ACTIVE,
    archivedAt: null,
    notes: "Synthetic profile with no second address line for form checks.",
  },
  {
    externalReference: "DEMO-PT-003",
    firstName: "Priya",
    lastName: "Sampleton",
    dateOfBirth: new Date("1995-12-05T00:00:00.000Z"),
    sex: PatientSex.OTHER,
    phone: "+1-555-0103",
    email: "priya.sampleton@demo-smile-dental.local",
    addressLine1: "303 Prototype Plaza",
    addressLine2: "Suite 3",
    city: "Mock Harbor",
    stateOrRegion: "MA",
    postalCode: "02137",
    status: PatientStatus.ACTIVE,
    archivedAt: null,
    notes: "Synthetic profile for search by contact and reference.",
  },
  {
    externalReference: "DEMO-PT-ARCHIVED",
    firstName: "Quinn",
    lastName: "Archivedemo",
    dateOfBirth: new Date("1967-02-18T00:00:00.000Z"),
    sex: PatientSex.UNKNOWN,
    phone: "+1-555-0104",
    email: "quinn.archivedemo@demo-smile-dental.local",
    addressLine1: "404 Archive Avenue",
    addressLine2: null,
    city: "Demo Junction",
    stateOrRegion: "MA",
    postalCode: "02138",
    status: PatientStatus.ARCHIVED,
    archivedAt: new Date("2026-01-15T15:00:00.000Z"),
    notes: "Synthetic archived profile retained for archive filter checks.",
  },
];

const demoBusinessHours = {
  monday: { isOpen: true, openTime: "08:30", closeTime: "17:30" },
  tuesday: { isOpen: true, openTime: "08:30", closeTime: "17:30" },
  wednesday: { isOpen: true, openTime: "08:30", closeTime: "17:30" },
  thursday: { isOpen: true, openTime: "08:30", closeTime: "17:30" },
  friday: { isOpen: true, openTime: "08:30", closeTime: "16:30" },
  saturday: { isOpen: true, openTime: "09:00", closeTime: "13:00" },
  sunday: { isOpen: false, openTime: null, closeTime: null },
};

const demoAppointmentSlotDefaults = {
  durationMinutes: 60,
  bufferBeforeMinutes: 10,
  bufferAfterMinutes: 10,
};

const demoBillingPreferences = {
  invoicePrefix: "DEMO",
  paymentTermDays: 14,
  notesTemplate: "Synthetic invoice note for Demo Smile Dental only.",
};

async function main() {
  const staffMembershipIdsByEmail = new Map<string, string>();
  const activePatientIdsByReference = new Map<string, string>();

  const clinic = await prisma.clinic.upsert({
    where: { slug: demoClinicSlug },
    create: {
      name: "Demo Smile Dental",
      slug: demoClinicSlug,
      status: "ACTIVE",
      timezone: "America/New_York",
      contactEmail: demoClinicEmail,
      contactPhone: "+1-555-010-2400",
      addressLine1: "2400 Demo Parkway",
      addressLine2: "Suite 110",
      city: "Brighton",
      stateOrRegion: "MA",
      postalCode: "02135",
      country: "US",
    },
    update: {
      name: "Demo Smile Dental",
      status: "ACTIVE",
      timezone: "America/New_York",
      contactEmail: demoClinicEmail,
      contactPhone: "+1-555-010-2400",
      addressLine1: "2400 Demo Parkway",
      addressLine2: "Suite 110",
      city: "Brighton",
      stateOrRegion: "MA",
      postalCode: "02135",
      country: "US",
    },
  });

  const ownerUser = await prisma.user.upsert({
    where: { email: demoOwnerEmail },
    create: {
      email: demoOwnerEmail,
      fullName: "Dr. Avery Demo",
      status: "ACTIVE",
    },
    update: {
      fullName: "Dr. Avery Demo",
      status: "ACTIVE",
    },
  });

  const ownerMembership = await prisma.staffMembership.upsert({
    where: {
      clinicId_userId: {
        clinicId: clinic.id,
        userId: ownerUser.id,
      },
    },
    create: {
      clinicId: clinic.id,
      userId: ownerUser.id,
      role: Role.CLINIC_OWNER,
      status: MembershipStatus.ACTIVE,
      jobTitle: "Demo Clinic Owner",
      isPrimaryOwner: true,
    },
    update: {
      role: Role.CLINIC_OWNER,
      status: MembershipStatus.ACTIVE,
      jobTitle: "Demo Clinic Owner",
      isPrimaryOwner: true,
    },
  });
  staffMembershipIdsByEmail.set(demoOwnerEmail, ownerMembership.id);

  for (const staffMember of demoStaffMembers) {
    const user = await prisma.user.upsert({
      where: { email: staffMember.email },
      create: {
        email: staffMember.email,
        fullName: staffMember.fullName,
        status: staffMember.status,
      },
      update: {
        fullName: staffMember.fullName,
        status: staffMember.status,
      },
    });

    const membership = await prisma.staffMembership.upsert({
      where: {
        clinicId_userId: {
          clinicId: clinic.id,
          userId: user.id,
        },
      },
      create: {
        clinicId: clinic.id,
        userId: user.id,
        role: staffMember.role,
        status: staffMember.status,
        jobTitle: staffMember.jobTitle,
        isPrimaryOwner: false,
      },
      update: {
        role: staffMember.role,
        status: staffMember.status,
        jobTitle: staffMember.jobTitle,
        isPrimaryOwner: false,
      },
    });
    staffMembershipIdsByEmail.set(staffMember.email, membership.id);
  }

  await prisma.clinicSettings.upsert({
    where: { clinicId: clinic.id },
    create: {
      clinicId: clinic.id,
      displayName: "Demo Smile Dental",
      locale: "en-US",
      timezone: "America/New_York",
      businessHoursJson: demoBusinessHours,
      appointmentSlotDefaultsJson: demoAppointmentSlotDefaults,
      billingPreferencesJson: demoBillingPreferences,
    },
    update: {
      displayName: "Demo Smile Dental",
      locale: "en-US",
      timezone: "America/New_York",
      businessHoursJson: demoBusinessHours,
      appointmentSlotDefaultsJson: demoAppointmentSlotDefaults,
      billingPreferencesJson: demoBillingPreferences,
    },
  });

  for (const patient of demoPatients) {
    const patientRecord = await prisma.patient.upsert({
      where: {
        clinicId_externalReference: {
          clinicId: clinic.id,
          externalReference: patient.externalReference,
        },
      },
      create: {
        clinicId: clinic.id,
        externalReference: patient.externalReference,
        firstName: patient.firstName,
        lastName: patient.lastName,
        dateOfBirth: patient.dateOfBirth,
        sex: patient.sex,
        phone: patient.phone,
        email: patient.email,
        addressLine1: patient.addressLine1,
        addressLine2: patient.addressLine2,
        city: patient.city,
        stateOrRegion: patient.stateOrRegion,
        postalCode: patient.postalCode,
        status: patient.status,
        archivedAt: patient.archivedAt,
        notes: patient.notes,
      },
      update: {
        clinicId: clinic.id,
        externalReference: patient.externalReference,
        firstName: patient.firstName,
        lastName: patient.lastName,
        dateOfBirth: patient.dateOfBirth,
        sex: patient.sex,
        phone: patient.phone,
        email: patient.email,
        addressLine1: patient.addressLine1,
        addressLine2: patient.addressLine2,
        city: patient.city,
        stateOrRegion: patient.stateOrRegion,
        postalCode: patient.postalCode,
        status: patient.status,
        archivedAt: patient.archivedAt,
        notes: patient.notes,
      },
    });

    if (patientRecord.status === PatientStatus.ACTIVE && patientRecord.externalReference) {
      activePatientIdsByReference.set(patientRecord.externalReference, patientRecord.id);
    }
  }

  const receptionistMembershipId = staffMembershipIdsByEmail.get(
    "reception@demo-smile-dental.local",
  );
  const dentistMembershipId = staffMembershipIdsByEmail.get(
    "dentist@demo-smile-dental.local",
  );
  const assistantMembershipId = staffMembershipIdsByEmail.get(
    "assistant@demo-smile-dental.local",
  );
  const firstActivePatientId = activePatientIdsByReference.get("DEMO-PT-001");
  const secondActivePatientId = activePatientIdsByReference.get("DEMO-PT-002");
  const thirdActivePatientId = activePatientIdsByReference.get("DEMO-PT-003");

  if (
    !receptionistMembershipId ||
    !dentistMembershipId ||
    !assistantMembershipId ||
    !firstActivePatientId ||
    !secondActivePatientId ||
    !thirdActivePatientId
  ) {
    throw new Error("Synthetic appointment seed prerequisites were not created.");
  }

  await prisma.billingLineItem.deleteMany({
    where: { clinicId: clinic.id },
  });

  await prisma.billingRecord.deleteMany({
    where: { clinicId: clinic.id },
  });

  await prisma.treatment.deleteMany({
    where: { clinicId: clinic.id },
  });

  await prisma.appointment.deleteMany({
    where: { clinicId: clinic.id },
  });

  await prisma.appointment.createMany({
    data: [
      {
        clinicId: clinic.id,
        patientId: firstActivePatientId,
        assignedStaffMembershipId: dentistMembershipId,
        createdByMembershipId: receptionistMembershipId,
        scheduledStartAt: new Date("2026-04-27T14:00:00.000Z"),
        scheduledEndAt: new Date("2026-04-27T15:00:00.000Z"),
        status: AppointmentStatus.SCHEDULED,
        reason: "Demo hygiene visit",
        chairOrRoom: "Demo Room 1",
        notes: "Synthetic appointment for schedule workflow checks.",
      },
      {
        clinicId: clinic.id,
        patientId: secondActivePatientId,
        assignedStaffMembershipId: dentistMembershipId,
        createdByMembershipId: ownerMembership.id,
        scheduledStartAt: new Date("2026-04-28T15:30:00.000Z"),
        scheduledEndAt: new Date("2026-04-28T16:30:00.000Z"),
        status: AppointmentStatus.CONFIRMED,
        reason: "Demo consultation",
        chairOrRoom: "Demo Room 2",
        notes: "Synthetic confirmed appointment for workflow checks.",
      },
      {
        clinicId: clinic.id,
        patientId: thirdActivePatientId,
        assignedStaffMembershipId: receptionistMembershipId,
        createdByMembershipId: receptionistMembershipId,
        scheduledStartAt: new Date("2026-04-29T13:00:00.000Z"),
        scheduledEndAt: new Date("2026-04-29T13:45:00.000Z"),
        status: AppointmentStatus.CHECKED_IN,
        reason: "Demo follow-up",
        chairOrRoom: "Demo Room 3",
        notes: "Synthetic checked-in appointment for status workflow checks.",
      },
      {
        clinicId: clinic.id,
        patientId: firstActivePatientId,
        assignedStaffMembershipId: dentistMembershipId,
        createdByMembershipId: receptionistMembershipId,
        scheduledStartAt: new Date("2026-04-25T14:00:00.000Z"),
        scheduledEndAt: new Date("2026-04-25T15:00:00.000Z"),
        status: AppointmentStatus.COMPLETED,
        reason: "Demo completed visit",
        chairOrRoom: "Demo Room 1",
        notes: "Synthetic recently completed appointment for history checks.",
      },
    ],
  });

  const seededAppointments = await prisma.appointment.findMany({
    where: { clinicId: clinic.id },
    select: {
      id: true,
      patientId: true,
      scheduledStartAt: true,
    },
  });
  const appointmentIdsByPatientAndStart = new Map(
    seededAppointments.map((appointment) => [
      `${appointment.patientId}:${appointment.scheduledStartAt.toISOString()}`,
      appointment.id,
    ]),
  );

  await prisma.treatment.createMany({
    data: [
      {
        clinicId: clinic.id,
        patientId: firstActivePatientId,
        appointmentId:
          appointmentIdsByPatientAndStart.get(
            `${firstActivePatientId}:2026-04-27T14:00:00.000Z`,
          ) ?? null,
        assignedDentistMembershipId: dentistMembershipId,
        assignedAssistantMembershipId: assistantMembershipId,
        code: "TX-1001",
        title: "Demo hygiene follow-through",
        status: TreatmentStatus.PLANNED,
        summary: "Synthetic planned treatment record for workflow checks.",
        draftNotes: "Human-authored demo operational note for upcoming staff review.",
        completedAt: null,
      },
      {
        clinicId: clinic.id,
        patientId: secondActivePatientId,
        appointmentId:
          appointmentIdsByPatientAndStart.get(
            `${secondActivePatientId}:2026-04-28T15:30:00.000Z`,
          ) ?? null,
        assignedDentistMembershipId: dentistMembershipId,
        assignedAssistantMembershipId: assistantMembershipId,
        code: "TX-1002",
        title: "Demo active restorative workflow",
        status: TreatmentStatus.IN_PROGRESS,
        summary: "Synthetic in-progress treatment record for work queue checks.",
        draftNotes: "Human-authored demo operational note for chairside coordination.",
        completedAt: null,
      },
      {
        clinicId: clinic.id,
        patientId: firstActivePatientId,
        appointmentId:
          appointmentIdsByPatientAndStart.get(
            `${firstActivePatientId}:2026-04-25T14:00:00.000Z`,
          ) ?? null,
        assignedDentistMembershipId: dentistMembershipId,
        assignedAssistantMembershipId: assistantMembershipId,
        code: "TX-1003",
        title: "Demo completed care workflow",
        status: TreatmentStatus.COMPLETED,
        summary: "Synthetic completed treatment record for history checks.",
        draftNotes: "Human-authored demo operational note retained for traceability.",
        completedAt: new Date("2026-04-25T15:05:00.000Z"),
      },
      {
        clinicId: clinic.id,
        patientId: thirdActivePatientId,
        appointmentId:
          appointmentIdsByPatientAndStart.get(
            `${thirdActivePatientId}:2026-04-29T13:00:00.000Z`,
          ) ?? null,
        assignedDentistMembershipId: dentistMembershipId,
        assignedAssistantMembershipId: assistantMembershipId,
        code: "TX-1004",
        title: "Demo cancelled care workflow",
        status: TreatmentStatus.CANCELLED,
        summary: "Synthetic cancelled treatment record for terminal-state checks.",
        draftNotes: "Human-authored demo operational note with no completion timestamp.",
        completedAt: null,
      },
    ],
  });

  const completedTreatment = await prisma.treatment.findFirst({
    where: {
      clinicId: clinic.id,
      code: "TX-1003",
      status: TreatmentStatus.COMPLETED,
    },
    select: {
      id: true,
      patientId: true,
      appointmentId: true,
    },
  });

  const completedAppointment = await prisma.appointment.findFirst({
    where: {
      clinicId: clinic.id,
      status: AppointmentStatus.COMPLETED,
      scheduledStartAt: {
        lt: new Date("2026-04-27T00:00:00.000Z"),
      },
    },
    orderBy: {
      scheduledStartAt: "desc",
    },
    select: {
      id: true,
      patientId: true,
    },
  });

  if (!completedTreatment || !completedAppointment) {
    throw new Error("Synthetic billing seed prerequisites were not created.");
  }

  const inProgressTreatment = await prisma.treatment.findFirst({
    where: {
      clinicId: clinic.id,
      code: "TX-1002",
      status: TreatmentStatus.IN_PROGRESS,
    },
    select: {
      id: true,
      patientId: true,
      appointmentId: true,
    },
  });

  if (!inProgressTreatment) {
    throw new Error("Synthetic AI seed prerequisites were not created.");
  }

  await prisma.billingRecord.create({
    data: {
      clinicId: clinic.id,
      patientId: completedTreatment.patientId,
      appointmentId: completedTreatment.appointmentId,
      treatmentId: completedTreatment.id,
      billingNumber: "DEMO-2026-0001",
      status: BillingStatus.ISSUED,
      currency: "USD",
      subtotalAmount: new Prisma.Decimal("325.00"),
      discountAmount: new Prisma.Decimal("25.00"),
      taxAmount: new Prisma.Decimal("0.00"),
      totalAmount: new Prisma.Decimal("300.00"),
      amountPaid: new Prisma.Decimal("125.00"),
      balanceDue: new Prisma.Decimal("175.00"),
      note: "Synthetic demo billing record for completed treatment workflow checks.",
      issuedAt: new Date("2026-04-25T15:30:00.000Z"),
      paidAt: null,
      lineItems: {
        create: [
          {
            clinicId: clinic.id,
            description: "Synthetic demo completed treatment line",
            quantity: new Prisma.Decimal("1.00"),
            unitPrice: new Prisma.Decimal("275.00"),
            lineTotal: new Prisma.Decimal("275.00"),
            sortOrder: 1,
          },
          {
            clinicId: clinic.id,
            description: "Synthetic demo care coordination line",
            quantity: new Prisma.Decimal("1.00"),
            unitPrice: new Prisma.Decimal("50.00"),
            lineTotal: new Prisma.Decimal("50.00"),
            sortOrder: 2,
          },
        ],
      },
    },
  });

  await prisma.billingRecord.create({
    data: {
      clinicId: clinic.id,
      patientId: completedAppointment.patientId,
      appointmentId: completedAppointment.id,
      treatmentId: null,
      billingNumber: "DEMO-2026-0002",
      status: BillingStatus.DRAFT,
      currency: "USD",
      subtotalAmount: new Prisma.Decimal("95.00"),
      discountAmount: new Prisma.Decimal("0.00"),
      taxAmount: new Prisma.Decimal("0.00"),
      totalAmount: new Prisma.Decimal("95.00"),
      amountPaid: new Prisma.Decimal("0.00"),
      balanceDue: new Prisma.Decimal("95.00"),
      note: "Synthetic demo appointment-linked billing draft for workflow checks.",
      issuedAt: null,
      paidAt: null,
      lineItems: {
        create: [
          {
            clinicId: clinic.id,
            description: "Synthetic demo completed appointment line",
            quantity: new Prisma.Decimal("1.00"),
            unitPrice: new Prisma.Decimal("95.00"),
            lineTotal: new Prisma.Decimal("95.00"),
            sortOrder: 1,
          },
        ],
      },
    },
  });

  await prisma.aiArtifact.deleteMany({
    where: { clinicId: clinic.id },
  });

  await prisma.aiArtifact.createMany({
    data: [
      {
        clinicId: clinic.id,
        patientId: inProgressTreatment.patientId,
        appointmentId: inProgressTreatment.appointmentId,
        treatmentId: inProgressTreatment.id,
        requestedByMembershipId: assistantMembershipId,
        reviewedByMembershipId: null,
        artifactType: AiArtifactType.INTERNAL_HANDOFF,
        inputSummary:
          "Synthetic active patient context plus in-progress treatment status.",
        sanitizedPromptSnapshot:
          "Template: create an internal handoff draft from bounded demo workflow labels and safe linked IDs.",
        outputText:
          "Synthetic AI-generated draft for staff review only.\n\nInternal handoff draft: confirm the next workflow owner, prepare the room handoff checklist, and keep the team note concise for human review.",
        status: AiArtifactStatus.GENERATED,
        reviewDecision: null,
        reviewedAt: null,
      },
      {
        clinicId: clinic.id,
        patientId: completedTreatment.patientId,
        appointmentId: completedTreatment.appointmentId,
        treatmentId: completedTreatment.id,
        requestedByMembershipId: dentistMembershipId,
        reviewedByMembershipId: ownerMembership.id,
        artifactType: AiArtifactType.VISIT_SUMMARY,
        inputSummary:
          "Synthetic completed appointment context plus completed workflow status.",
        sanitizedPromptSnapshot:
          "Template: create a visit workflow summary from redacted demo context categories and safe linked IDs.",
        outputText:
          "Synthetic AI-generated draft for staff review only.\n\nVisit workflow summary draft: mark the visit workflow as reviewed, confirm follow-through ownership, and keep operational next steps visible to the clinic team.",
        status: AiArtifactStatus.APPROVED,
        reviewDecision: "APPROVE",
        reviewedAt: new Date("2026-04-25T16:00:00.000Z"),
      },
      {
        clinicId: clinic.id,
        patientId: completedAppointment.patientId,
        appointmentId: completedAppointment.id,
        treatmentId: null,
        requestedByMembershipId: ownerMembership.id,
        reviewedByMembershipId: dentistMembershipId,
        artifactType: AiArtifactType.FOLLOW_UP_DRAFT,
        inputSummary:
          "Synthetic completed appointment category for staff-reviewed follow-up drafting.",
        sanitizedPromptSnapshot:
          "Template: draft follow-up wording from non-identifying demo workflow categories only.",
        outputText:
          "Synthetic AI-generated draft for staff review only.\n\nFollow-up draft: thank the recipient for visiting the clinic, reference that staff will confirm any operational next steps, and keep the wording non-final until reviewed.",
        status: AiArtifactStatus.REJECTED,
        reviewDecision: "REJECT",
        reviewedAt: new Date("2026-04-25T16:15:00.000Z"),
      },
    ],
  });
}

main()
  .catch((error) => {
    console.error("Failed to seed demo clinic workspace.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
