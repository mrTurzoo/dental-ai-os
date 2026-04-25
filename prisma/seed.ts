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
  monday: { start: "08:30", end: "17:30", closed: false },
  tuesday: { start: "08:30", end: "17:30", closed: false },
  wednesday: { start: "08:30", end: "17:30", closed: false },
  thursday: { start: "08:30", end: "17:30", closed: false },
  friday: { start: "08:30", end: "16:30", closed: false },
  saturday: { start: "09:00", end: "13:00", closed: false },
  sunday: { start: null, end: null, closed: true },
};

const demoAppointmentSlotDefaults = {
  defaultDurationMinutes: 60,
  hygieneDurationMinutes: 45,
  bufferMinutes: 10,
  leadTimeMinutes: 30,
  calendarStartHour: "08:00",
  calendarEndHour: "18:00",
};

const demoBillingPreferences = {
  currency: "USD",
  invoicePrefix: "DEMO",
  paymentTermsDays: 14,
  defaultTaxRateBasisPoints: 0,
  invoiceFooter: "Demo billing profile for synthetic development workflows only.",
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
