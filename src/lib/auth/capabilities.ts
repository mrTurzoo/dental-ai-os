export const capabilities = Object.freeze([
  "clinic.settings.read",
  "clinic.settings.write",
  "staff.read",
  "staff.write",
  "patients.read",
  "patients.write",
  "appointments.read",
  "appointments.write",
  "treatments.read",
  "treatments.write",
  "billing.read",
  "billing.write",
  "ai.request",
  "ai.review",
  "audit.read",
] as const);

export type Capability = (typeof capabilities)[number];

export type StaffRole =
  | "CLINIC_OWNER"
  | "DENTIST"
  | "RECEPTIONIST"
  | "DENTAL_ASSISTANT"
  | "BILLING_ADMIN";

export const capabilitiesByRole = Object.freeze({
  CLINIC_OWNER: capabilities,
  DENTIST: Object.freeze([
    "patients.read",
    "patients.write",
    "appointments.read",
    "treatments.read",
    "treatments.write",
    "ai.request",
    "ai.review",
  ] as const satisfies readonly Capability[]),
  RECEPTIONIST: Object.freeze([
    "patients.read",
    "patients.write",
    "appointments.read",
    "appointments.write",
  ] as const satisfies readonly Capability[]),
  DENTAL_ASSISTANT: Object.freeze([
    "patients.read",
    "appointments.read",
    "treatments.read",
    "treatments.write",
    "ai.request",
  ] as const satisfies readonly Capability[]),
  BILLING_ADMIN: Object.freeze([
    "patients.read",
    "billing.read",
    "billing.write",
  ] as const satisfies readonly Capability[]),
} as const satisfies Readonly<Record<StaffRole, readonly Capability[]>>);

export const roleCapabilities = capabilitiesByRole;

const capabilitySet = new Set<Capability>(capabilities);

export function isCapability(value: string): value is Capability {
  return capabilitySet.has(value as Capability);
}

export function getCapabilitiesForRole(
  role: StaffRole,
): readonly Capability[] {
  return capabilitiesByRole[role];
}

export function hasCapability(
  role: StaffRole,
  capability: Capability,
): boolean {
  const roleCapabilityList: readonly Capability[] = capabilitiesByRole[role];

  return roleCapabilityList.includes(capability);
}
