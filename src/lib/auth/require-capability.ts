import "server-only";

import {
  getCurrentClinicContext,
  type CurrentClinicContext,
} from "@/lib/auth/current-clinic";
import {
  type Capability,
  type StaffRole,
  hasCapability,
} from "@/lib/auth/capabilities";

const authorizationErrorMessage =
  "Unable to access the requested clinic resource.";

export function assertCapability(
  role: StaffRole,
  capability: Capability,
): void {
  if (!hasCapability(role, capability)) {
    throw new Error(authorizationErrorMessage);
  }
}

export function requireCapabilityForContext(
  context: CurrentClinicContext,
  capability: Capability,
): CurrentClinicContext {
  assertCapability(context.role as StaffRole, capability);

  return context;
}

export async function requireCapability(
  capability: Capability,
): Promise<CurrentClinicContext> {
  const context = await getCurrentClinicContext().catch(() => {
    throw new Error(authorizationErrorMessage);
  });

  return requireCapabilityForContext(context, capability);
}
