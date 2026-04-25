"use server";

import "server-only";

import { revalidatePath } from "next/cache";

import { writeAuditLog } from "@/lib/audit/audit-log";
import { requireOwner } from "@/lib/auth/require-owner";
import { prisma } from "@/lib/db/prisma";
import {
  appointmentSlotDefaultsSchema,
  billingPreferencesSchema,
  businessHoursSchema,
  clinicSettingsInputSchema,
  type AppointmentSlotDefaultsInput,
  type BillingPreferencesInput,
  type BusinessHoursInput,
  type ClinicSettingsInput,
} from "@/lib/validations/clinic-settings";

const businessDayKeys = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

const defaultBusinessHours: BusinessHoursInput = {
  monday: { isOpen: true, openTime: "08:30", closeTime: "17:30" },
  tuesday: { isOpen: true, openTime: "08:30", closeTime: "17:30" },
  wednesday: { isOpen: true, openTime: "08:30", closeTime: "17:30" },
  thursday: { isOpen: true, openTime: "08:30", closeTime: "17:30" },
  friday: { isOpen: true, openTime: "08:30", closeTime: "16:30" },
  saturday: { isOpen: true, openTime: "09:00", closeTime: "13:00" },
  sunday: { isOpen: false, openTime: undefined, closeTime: undefined },
};

const defaultAppointmentSlotDefaults: AppointmentSlotDefaultsInput = {
  durationMinutes: 60,
  bufferBeforeMinutes: 10,
  bufferAfterMinutes: 10,
};

const defaultBillingPreferences: BillingPreferencesInput = {
  invoicePrefix: "DEMO",
  paymentTermDays: 14,
  notesTemplate: "Synthetic invoice note for Demo Smile Dental only.",
};

type SearchableClinicRecord = Awaited<ReturnType<typeof getClinicSettingsRecord>>;

export type SettingsPageData = {
  clinic: {
    id: string;
    slug: string;
    name: string;
    timezone: string;
    contactEmail: string;
    contactPhone: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    stateOrRegion: string;
    postalCode: string;
    country: string;
  };
  settings: {
    id: string;
    displayName: string;
    locale: string;
    timezone: string;
    businessHours: BusinessHoursInput;
    appointmentSlotDefaults: AppointmentSlotDefaultsInput;
    billingPreferences: BillingPreferencesInput;
  };
  access: {
    clinicSlug: string;
    membershipId: string;
  };
};

export type SettingsActionResult = {
  status: "success" | "validation-error" | "error";
  message: string;
  fieldErrors?: Record<string, string[]>;
};

async function getClinicSettingsRecord(clinicId: string) {
  const clinic = await prisma.clinic.findUnique({
    where: { id: clinicId },
    select: {
      id: true,
      slug: true,
      name: true,
      timezone: true,
      contactEmail: true,
      contactPhone: true,
      addressLine1: true,
      addressLine2: true,
      city: true,
      stateOrRegion: true,
      postalCode: true,
      country: true,
      settings: {
        select: {
          id: true,
          displayName: true,
          locale: true,
          timezone: true,
          businessHoursJson: true,
          appointmentSlotDefaultsJson: true,
          billingPreferencesJson: true,
        },
      },
    },
  });

  if (!clinic?.settings) {
    throw new Error("Unable to load clinic settings.");
  }

  return {
    ...clinic,
    settings: clinic.settings,
  };
}

function normalizeBusinessHours(value: unknown) {
  const parsed = businessHoursSchema.safeParse(value);
  return parsed.success ? parsed.data : defaultBusinessHours;
}

function normalizeAppointmentSlotDefaults(value: unknown) {
  const parsed = appointmentSlotDefaultsSchema.safeParse(value);
  return parsed.success ? parsed.data : defaultAppointmentSlotDefaults;
}

function normalizeBillingPreferences(value: unknown) {
  const parsed = billingPreferencesSchema.safeParse(value);
  return parsed.success ? parsed.data : defaultBillingPreferences;
}

function getTextValue(payload: FormData, key: string) {
  const value = payload.get(key);
  return typeof value === "string" ? value : "";
}

function createClinicSettingsInput(payload: FormData): ClinicSettingsInput {
  return clinicSettingsInputSchema.parse({
    name: getTextValue(payload, "name"),
    displayName: getTextValue(payload, "displayName"),
    timezone: getTextValue(payload, "timezone"),
    contactEmail: getTextValue(payload, "contactEmail"),
    contactPhone: getTextValue(payload, "contactPhone"),
    addressLine1: getTextValue(payload, "addressLine1"),
    addressLine2: getTextValue(payload, "addressLine2"),
    city: getTextValue(payload, "city"),
    stateOrRegion: getTextValue(payload, "stateOrRegion"),
    postalCode: getTextValue(payload, "postalCode"),
    country: getTextValue(payload, "country"),
    businessHours: Object.fromEntries(
      businessDayKeys.map((day) => [
        day,
        {
          isOpen: getTextValue(payload, `businessHours.${day}.isOpen`),
          openTime: getTextValue(payload, `businessHours.${day}.openTime`),
          closeTime: getTextValue(payload, `businessHours.${day}.closeTime`),
        },
      ]),
    ),
    appointmentSlotDefaults: {
      durationMinutes: getTextValue(
        payload,
        "appointmentSlotDefaults.durationMinutes",
      ),
      bufferBeforeMinutes: getTextValue(
        payload,
        "appointmentSlotDefaults.bufferBeforeMinutes",
      ),
      bufferAfterMinutes: getTextValue(
        payload,
        "appointmentSlotDefaults.bufferAfterMinutes",
      ),
    },
    billingPreferences: {
      invoicePrefix: getTextValue(payload, "billingPreferences.invoicePrefix"),
      paymentTermDays: getTextValue(
        payload,
        "billingPreferences.paymentTermDays",
      ),
      notesTemplate: getTextValue(payload, "billingPreferences.notesTemplate"),
    },
  });
}

function getChangedFields(
  current: SettingsPageData,
  next: ClinicSettingsInput,
) {
  const changedFields: string[] = [];

  if (current.clinic.name !== next.name) changedFields.push("clinic.name");
  if (current.settings.displayName !== next.displayName) {
    changedFields.push("clinicSettings.displayName");
  }
  if (current.settings.timezone !== next.timezone) {
    changedFields.push("clinicSettings.timezone");
  }
  if (current.clinic.timezone !== next.timezone) {
    changedFields.push("clinic.timezone");
  }
  if (current.clinic.contactEmail !== next.contactEmail) {
    changedFields.push("clinic.contactEmail");
  }
  if (current.clinic.contactPhone !== next.contactPhone) {
    changedFields.push("clinic.contactPhone");
  }
  if (current.clinic.addressLine1 !== next.addressLine1) {
    changedFields.push("clinic.addressLine1");
  }
  if ((current.clinic.addressLine2 ?? "") !== (next.addressLine2 ?? "")) {
    changedFields.push("clinic.addressLine2");
  }
  if (current.clinic.city !== next.city) changedFields.push("clinic.city");
  if (current.clinic.stateOrRegion !== next.stateOrRegion) {
    changedFields.push("clinic.stateOrRegion");
  }
  if (current.clinic.postalCode !== next.postalCode) {
    changedFields.push("clinic.postalCode");
  }
  if (current.clinic.country !== next.country) {
    changedFields.push("clinic.country");
  }
  if (
    JSON.stringify(current.settings.businessHours) !==
    JSON.stringify(next.businessHours)
  ) {
    changedFields.push("clinicSettings.businessHours");
  }
  if (
    JSON.stringify(current.settings.appointmentSlotDefaults) !==
    JSON.stringify(next.appointmentSlotDefaults)
  ) {
    changedFields.push("clinicSettings.appointmentSlotDefaults");
  }
  if (
    JSON.stringify(current.settings.billingPreferences) !==
    JSON.stringify(next.billingPreferences)
  ) {
    changedFields.push("clinicSettings.billingPreferences");
  }

  return changedFields;
}

function toSettingsPageData(
  clinic: NonNullable<SearchableClinicRecord>,
  membershipId: string,
): SettingsPageData {
  return {
    clinic: {
      id: clinic.id,
      slug: clinic.slug,
      name: clinic.name,
      timezone: clinic.timezone,
      contactEmail: clinic.contactEmail,
      contactPhone: clinic.contactPhone,
      addressLine1: clinic.addressLine1,
      addressLine2: clinic.addressLine2 ?? "",
      city: clinic.city,
      stateOrRegion: clinic.stateOrRegion,
      postalCode: clinic.postalCode,
      country: clinic.country,
    },
    settings: {
      id: clinic.settings.id,
      displayName: clinic.settings.displayName,
      locale: clinic.settings.locale,
      timezone: clinic.settings.timezone,
      businessHours: normalizeBusinessHours(clinic.settings.businessHoursJson),
      appointmentSlotDefaults: normalizeAppointmentSlotDefaults(
        clinic.settings.appointmentSlotDefaultsJson,
      ),
      billingPreferences: normalizeBillingPreferences(
        clinic.settings.billingPreferencesJson,
      ),
    },
    access: {
      clinicSlug: clinic.slug,
      membershipId,
    },
  };
}

export async function getClinicSettingsPageData(): Promise<SettingsPageData> {
  const access = await requireOwner();
  const clinic = await getClinicSettingsRecord(access.clinicId);
  return toSettingsPageData(clinic, access.membershipId);
}

export async function updateClinicSettings(
  payload: FormData,
): Promise<SettingsActionResult> {
  const access = await requireOwner();
  const currentRecord = await getClinicSettingsRecord(access.clinicId);
  const current = toSettingsPageData(currentRecord, access.membershipId);

  const parsedInput = clinicSettingsInputSchema.safeParse({
    name: getTextValue(payload, "name"),
    displayName: getTextValue(payload, "displayName"),
    timezone: getTextValue(payload, "timezone"),
    contactEmail: getTextValue(payload, "contactEmail"),
    contactPhone: getTextValue(payload, "contactPhone"),
    addressLine1: getTextValue(payload, "addressLine1"),
    addressLine2: getTextValue(payload, "addressLine2"),
    city: getTextValue(payload, "city"),
    stateOrRegion: getTextValue(payload, "stateOrRegion"),
    postalCode: getTextValue(payload, "postalCode"),
    country: getTextValue(payload, "country"),
    businessHours: Object.fromEntries(
      businessDayKeys.map((day) => [
        day,
        {
          isOpen: getTextValue(payload, `businessHours.${day}.isOpen`),
          openTime: getTextValue(payload, `businessHours.${day}.openTime`),
          closeTime: getTextValue(payload, `businessHours.${day}.closeTime`),
        },
      ]),
    ),
    appointmentSlotDefaults: {
      durationMinutes: getTextValue(
        payload,
        "appointmentSlotDefaults.durationMinutes",
      ),
      bufferBeforeMinutes: getTextValue(
        payload,
        "appointmentSlotDefaults.bufferBeforeMinutes",
      ),
      bufferAfterMinutes: getTextValue(
        payload,
        "appointmentSlotDefaults.bufferAfterMinutes",
      ),
    },
    billingPreferences: {
      invoicePrefix: getTextValue(payload, "billingPreferences.invoicePrefix"),
      paymentTermDays: getTextValue(
        payload,
        "billingPreferences.paymentTermDays",
      ),
      notesTemplate: getTextValue(payload, "billingPreferences.notesTemplate"),
    },
  });

  if (!parsedInput.success) {
    return {
      status: "validation-error",
      message:
        "Please correct the highlighted Clinic Settings values and try again.",
      fieldErrors: parsedInput.error.flatten().fieldErrors,
    };
  }

  const next = createClinicSettingsInput(payload);
  const changedFields = getChangedFields(current, next);

  await prisma.$transaction(async (transaction) => {
    await transaction.clinic.update({
      where: { id: access.clinicId },
      data: {
        name: next.name,
        timezone: next.timezone,
        contactEmail: next.contactEmail,
        contactPhone: next.contactPhone,
        addressLine1: next.addressLine1,
        addressLine2: next.addressLine2 ?? null,
        city: next.city,
        stateOrRegion: next.stateOrRegion,
        postalCode: next.postalCode,
        country: next.country,
      },
    });

    await transaction.clinicSettings.update({
      where: { clinicId: access.clinicId },
      data: {
        displayName: next.displayName,
        timezone: next.timezone,
        businessHoursJson: next.businessHours,
        appointmentSlotDefaultsJson: next.appointmentSlotDefaults,
        billingPreferencesJson: next.billingPreferences,
      },
    });
  });

  if (changedFields.length > 0) {
    await writeAuditLog({
      clinicId: access.clinicId,
      actorMembershipId: access.membershipId,
      entityType: "clinicSettings",
      entityId: current.settings.id,
      action: "updated",
      summary: "Updated clinic settings defaults.",
      metadata: {
        changedFields,
      },
    });
  }

  revalidatePath('/settings');

  return {
    status: "success",
    message:
      changedFields.length > 0
        ? "Clinic Settings updated successfully."
        : "Clinic Settings were already up to date.",
  };
}
