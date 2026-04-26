import "server-only";

import {
  appointmentSlotDefaultsSchema,
  businessHoursSchema,
  type AppointmentSlotDefaultsInput,
  type BusinessHoursInput,
} from "@/lib/validations/clinic-settings";

type ClinicWallTimeParts = {
  year: number;
  month: number;
  day: number;
  weekday: keyof BusinessHoursInput;
  hour: number;
  minute: number;
};

type AppointmentIntervalValidationInput = {
  scheduledStartAt: Date;
  scheduledEndAt: Date;
  businessHours: BusinessHoursInput;
  timezone: string;
};

type AppointmentIntervalValidationResult =
  | { ok: true }
  | { ok: false; field: "startTime" | "endTime"; message: string };

const outsideBusinessHoursMessage = "Choose a time inside clinic business hours.";

const weekdays = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

const wallTimeFormatterCache = new Map<string, Intl.DateTimeFormat>();

function getWallTimeFormatter(timezone: string) {
  const cachedFormatter = wallTimeFormatterCache.get(timezone);
  if (cachedFormatter) {
    return cachedFormatter;
  }

  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    calendar: "iso8601",
    numberingSystem: "latn",
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  wallTimeFormatterCache.set(timezone, formatter);
  return formatter;
}

function parseScheduleDate(scheduleDate: string) {
  const [year, month, day] = scheduleDate.split("-").map(Number);
  return { year, month, day };
}

function parseTime(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return { hour, minute };
}

function timeToMinutes(time: string) {
  const { hour, minute } = parseTime(time);
  return hour * 60 + minute;
}

function wallPartsToUtcMs(parts: Omit<ClinicWallTimeParts, "weekday">) {
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
}

function getClinicWallTimeParts(date: Date, timezone: string): ClinicWallTimeParts {
  const parts = getWallTimeFormatter(timezone).formatToParts(date);
  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );

  const weekdayIndex = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(
    values.weekday ?? "",
  );

  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
    weekday: weekdays[weekdayIndex] ?? "sunday",
    hour: Number(values.hour),
    minute: Number(values.minute),
  };
}

function formatClinicDate(parts: Pick<ClinicWallTimeParts, "year" | "month" | "day">) {
  return `${parts.year.toString().padStart(4, "0")}-${parts.month
    .toString()
    .padStart(2, "0")}-${parts.day.toString().padStart(2, "0")}`;
}

export function parseClinicWallTimeToUtc(
  scheduleDate: string,
  time: string,
  timezone: string,
) {
  const desiredDate = parseScheduleDate(scheduleDate);
  const desiredTime = parseTime(time);
  let utcMs = wallPartsToUtcMs({ ...desiredDate, ...desiredTime });

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const actualParts = getClinicWallTimeParts(new Date(utcMs), timezone);
    const actualUtcMs = wallPartsToUtcMs(actualParts);
    const desiredUtcMs = wallPartsToUtcMs({ ...desiredDate, ...desiredTime });
    const differenceMs = desiredUtcMs - actualUtcMs;

    if (differenceMs === 0) {
      break;
    }

    utcMs += differenceMs;
  }

  return new Date(utcMs);
}

export function getClinicDateRange(scheduleDate: string, timezone: string) {
  const start = parseClinicWallTimeToUtc(scheduleDate, "00:00", timezone);
  const end = parseClinicWallTimeToUtc(addClinicDays(scheduleDate, 1), "00:00", timezone);

  return { start, end };
}

export function getTodayClinicDate(timezone: string) {
  return formatClinicDate(getClinicWallTimeParts(new Date(), timezone));
}

export function addClinicDays(scheduleDate: string, days: number) {
  const { year, month, day } = parseScheduleDate(scheduleDate);
  const date = new Date(Date.UTC(year, month - 1, day + days));

  return formatClinicDate({
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  });
}

export function getDefaultAppointmentDurationMinutes(
  settings: AppointmentSlotDefaultsInput | unknown,
) {
  return appointmentSlotDefaultsSchema.parse(settings).durationMinutes;
}

export function validateAppointmentInterval({
  scheduledStartAt,
  scheduledEndAt,
  businessHours,
  timezone,
}: AppointmentIntervalValidationInput): AppointmentIntervalValidationResult {
  const parsedBusinessHours = businessHoursSchema.parse(businessHours);

  if (scheduledEndAt <= scheduledStartAt) {
    return {
      ok: false,
      field: "endTime",
      message: "End time must be after start time.",
    };
  }

  const startParts = getClinicWallTimeParts(scheduledStartAt, timezone);
  const endParts = getClinicWallTimeParts(scheduledEndAt, timezone);
  const startDate = formatClinicDate(startParts);
  const endDate = formatClinicDate(endParts);

  if (startDate !== endDate) {
    return {
      ok: false,
      field: "endTime",
      message: outsideBusinessHoursMessage,
    };
  }

  const businessDay = parsedBusinessHours[startParts.weekday];

  if (!businessDay.isOpen || !businessDay.openTime || !businessDay.closeTime) {
    return {
      ok: false,
      field: "startTime",
      message: outsideBusinessHoursMessage,
    };
  }

  const openMinutes = timeToMinutes(businessDay.openTime);
  const closeMinutes = timeToMinutes(businessDay.closeTime);
  const startMinutes = startParts.hour * 60 + startParts.minute;
  const endMinutes = endParts.hour * 60 + endParts.minute;

  if (startMinutes < openMinutes) {
    return {
      ok: false,
      field: "startTime",
      message: outsideBusinessHoursMessage,
    };
  }

  if (endMinutes > closeMinutes) {
    return {
      ok: false,
      field: "endTime",
      message: outsideBusinessHoursMessage,
    };
  }

  return { ok: true };
}

export function normalizeChairOrRoom(value: string | null | undefined) {
  if (!value) {
    return undefined;
  }

  const normalizedValue = value.trim().replace(/\s+/g, " ");
  return normalizedValue.length > 0 ? normalizedValue : undefined;
}
