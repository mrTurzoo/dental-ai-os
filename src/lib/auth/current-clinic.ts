import "server-only";

import { MembershipStatus, Role } from "@prisma/client";
import { cache } from "react";

import { prisma } from "@/lib/db/prisma";

const defaultDemoUserEmail = "owner@demo-smile-dental.local";
const currentClinicAccessError = "Unable to access the current clinic workspace.";

export type CurrentClinicContext = {
  userId: string;
  membershipId: string;
  role: Role;
  clinicId: string;
  clinicSlug: string;
  timezone: string;
};

function getDemoUserEmail() {
  const configuredEmail = process.env.DEMO_USER_EMAIL?.trim().toLowerCase();

  return configuredEmail && configuredEmail.length > 0
    ? configuredEmail
    : defaultDemoUserEmail;
}

export const getCurrentClinicContext = cache(
  async (): Promise<CurrentClinicContext> => {
    const user = await prisma.user.findUnique({
      where: { email: getDemoUserEmail() },
      select: { id: true },
    });

    if (!user) {
      throw new Error(currentClinicAccessError);
    }

    const membership = await prisma.staffMembership.findFirst({
      where: {
        userId: user.id,
        status: MembershipStatus.ACTIVE,
      },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        role: true,
        clinicId: true,
        clinic: {
          select: {
            slug: true,
            timezone: true,
            settings: {
              select: {
                timezone: true,
              },
            },
          },
        },
      },
    });

    if (!membership) {
      throw new Error(currentClinicAccessError);
    }

    return {
      userId: user.id,
      membershipId: membership.id,
      role: membership.role,
      clinicId: membership.clinicId,
      clinicSlug: membership.clinic.slug,
      timezone: membership.clinic.settings?.timezone ?? membership.clinic.timezone,
    };
  },
);
