import "server-only";

import { MembershipStatus, Role } from "@prisma/client";

import { requireCapability } from "@/lib/auth/require-capability";
import { prisma } from "@/lib/db/prisma";
import {
  createStaffMembershipInputSchema,
  updateStaffMembershipRoleInputSchema,
  updateStaffMembershipStatusInputSchema,
  type CreateStaffMembershipInput,
  type UpdateStaffMembershipRoleInput,
  type UpdateStaffMembershipStatusInput,
} from "@/lib/validations/staff-membership";

const staffMembershipAccessError =
  "Unable to manage staff memberships for the current clinic.";

export type StaffMembershipListItem = {
  membershipId: string;
  name: string;
  email: string;
  role: Role;
  status: MembershipStatus;
  jobTitle: string;
};

export type StaffMembershipMutationResult = {
  clinicId: string;
  actorMembershipId: string;
  membershipId: string;
  changed: boolean;
};

export type CreateStaffMembershipResult = StaffMembershipMutationResult & {
  role: Role;
  status: MembershipStatus;
};

export type UpdateStaffMembershipRoleResult = StaffMembershipMutationResult & {
  previousRole: Role;
  newRole: Role;
};

export type UpdateStaffMembershipStatusResult = StaffMembershipMutationResult & {
  previousStatus: MembershipStatus;
  newStatus: MembershipStatus;
};

export async function listStaffMemberships(): Promise<
  StaffMembershipListItem[]
> {
  const access = await requireCapability("staff.read");

  const memberships = await prisma.staffMembership.findMany({
    where: {
      clinicId: access.clinicId,
    },
    orderBy: [{ createdAt: "asc" }],
    select: {
      id: true,
      role: true,
      status: true,
      jobTitle: true,
      user: {
        select: {
          fullName: true,
          email: true,
        },
      },
    },
  });

  return memberships.map((membership) => ({
    membershipId: membership.id,
    name: membership.user.fullName,
    email: membership.user.email,
    role: membership.role,
    status: membership.status,
    jobTitle: membership.jobTitle ?? "",
  }));
}

export async function createStaffMembership(
  input: CreateStaffMembershipInput,
): Promise<CreateStaffMembershipResult> {
  const access = await requireCapability("staff.write");
  const parsedInput = createStaffMembershipInputSchema.parse(input);

  const membership = await prisma.$transaction(async (transaction) => {
    const user = await transaction.user.upsert({
      where: {
        email: parsedInput.email,
      },
      update: {},
      create: {
        email: parsedInput.email,
        fullName: parsedInput.name,
        status: "ACTIVE",
      },
      select: {
        id: true,
      },
    });

    const existingMembership = await transaction.staffMembership.findUnique({
      where: {
        clinicId_userId: {
          clinicId: access.clinicId,
          userId: user.id,
        },
      },
      select: {
        id: true,
      },
    });

    if (existingMembership) {
      throw new Error(staffMembershipAccessError);
    }

    return transaction.staffMembership.create({
      data: {
        clinicId: access.clinicId,
        userId: user.id,
        role: parsedInput.role,
        status: MembershipStatus.ACTIVE,
        jobTitle: parsedInput.jobTitle ?? null,
      },
      select: {
        id: true,
        role: true,
        status: true,
      },
    });
  });

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.membershipId,
    membershipId: membership.id,
    role: membership.role,
    status: membership.status,
    changed: true,
  };
}

export async function updateStaffMembershipRole(
  input: UpdateStaffMembershipRoleInput,
): Promise<UpdateStaffMembershipRoleResult> {
  const access = await requireCapability("staff.write");
  const parsedInput = updateStaffMembershipRoleInputSchema.parse(input);

  const currentMembership = await prisma.staffMembership.findFirst({
    where: {
      id: parsedInput.membershipId,
      clinicId: access.clinicId,
    },
    select: {
      id: true,
      role: true,
      isPrimaryOwner: true,
    },
  });

  if (!currentMembership) {
    throw new Error(staffMembershipAccessError);
  }

  if (
    currentMembership.isPrimaryOwner &&
    currentMembership.role !== parsedInput.role
  ) {
    throw new Error(staffMembershipAccessError);
  }

  if (currentMembership.role !== parsedInput.role) {
    await prisma.staffMembership.updateMany({
      where: {
        id: parsedInput.membershipId,
        clinicId: access.clinicId,
      },
      data: {
        role: parsedInput.role,
      },
    });
  }

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.membershipId,
    membershipId: currentMembership.id,
    previousRole: currentMembership.role,
    newRole: parsedInput.role,
    changed: currentMembership.role !== parsedInput.role,
  };
}

export async function updateStaffMembershipStatus(
  input: UpdateStaffMembershipStatusInput,
): Promise<UpdateStaffMembershipStatusResult> {
  const access = await requireCapability("staff.write");
  const parsedInput = updateStaffMembershipStatusInputSchema.parse(input);

  const currentMembership = await prisma.staffMembership.findFirst({
    where: {
      id: parsedInput.membershipId,
      clinicId: access.clinicId,
    },
    select: {
      id: true,
      status: true,
      isPrimaryOwner: true,
    },
  });

  if (!currentMembership) {
    throw new Error(staffMembershipAccessError);
  }

  if (
    currentMembership.isPrimaryOwner &&
    currentMembership.status !== parsedInput.status
  ) {
    throw new Error(staffMembershipAccessError);
  }

  if (currentMembership.status !== parsedInput.status) {
    await prisma.staffMembership.updateMany({
      where: {
        id: parsedInput.membershipId,
        clinicId: access.clinicId,
      },
      data: {
        status: parsedInput.status,
      },
    });
  }

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.membershipId,
    membershipId: currentMembership.id,
    previousStatus: currentMembership.status,
    newStatus: parsedInput.status,
    changed: currentMembership.status !== parsedInput.status,
  };
}
