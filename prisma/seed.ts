import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, MembershipStatus, Role } from "@prisma/client";

const defaultDatabaseUrl =
  "postgresql://postgres:postgres@localhost:5432/dental_ai_os?schema=public";

const connectionString = process.env.DATABASE_URL ?? defaultDatabaseUrl;

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const demoClinicSlug = "demo-smile-dental";
const demoClinicEmail = "hello@demo-smile-dental.local";
const demoOwnerEmail = "owner@demo-smile-dental.local";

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

  await prisma.staffMembership.upsert({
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
}

main()
  .catch((error) => {
    console.error("Failed to seed demo clinic workspace.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
