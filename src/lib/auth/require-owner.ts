import "server-only";

import { Role } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import {
  getCurrentClinicContext,
  type CurrentClinicContext,
} from "@/lib/auth/current-clinic";

const clinicSettingsAccessError =
  "Unable to access clinic settings for the current workspace.";

type RequireOwnerOptions = {
  requirePrimaryOwner?: boolean;
};

export async function requireOwner(
  options?: RequireOwnerOptions,
): Promise<CurrentClinicContext> {
  const context = await getCurrentClinicContext().catch(() => {
    throw new Error(clinicSettingsAccessError);
  });

  if (context.role !== Role.CLINIC_OWNER) {
    throw new Error(clinicSettingsAccessError);
  }

  if (options?.requirePrimaryOwner) {
    const membership = await prisma.staffMembership.findUnique({
      where: {
        id: context.membershipId,
      },
      select: {
        isPrimaryOwner: true,
      },
    });

    if (!membership?.isPrimaryOwner) {
      throw new Error(clinicSettingsAccessError);
    }
  }

  return context;
}
