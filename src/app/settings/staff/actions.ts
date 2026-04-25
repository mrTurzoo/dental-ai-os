"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireOwner } from "@/lib/auth/require-owner";
import { writeAuditLog } from "@/lib/audit/audit-log";
import {
  createStaffMembership,
  listStaffMemberships,
  updateStaffMembershipRole,
  updateStaffMembershipStatus,
} from "@/lib/staff/staff-memberships";
import type {
  CreateStaffMembershipInput,
  UpdateStaffMembershipRoleInput,
  UpdateStaffMembershipStatusInput,
} from "@/lib/validations/staff-membership";

const staffPath = "/settings/staff";

function getTextValue(payload: FormData, key: string) {
  const value = payload.get(key);
  return typeof value === "string" ? value : "";
}

export async function getStaffRolesPageData() {
  return {
    staff: await listStaffMemberships(),
  };
}

export async function createStaffMembershipAction(payload: FormData) {
  await requireOwner();

  const result = await createStaffMembership({
    name: getTextValue(payload, "name"),
    email: getTextValue(payload, "email"),
    role: getTextValue(payload, "role") as CreateStaffMembershipInput["role"],
    jobTitle: getTextValue(payload, "jobTitle"),
  });

  await writeAuditLog({
    clinicId: result.clinicId,
    actorMembershipId: result.actorMembershipId,
    entityType: "staffMembership",
    entityId: result.membershipId,
    action: "created",
    summary: "Created staff membership.",
    metadata: {
      changedFields: ["role", "status", "jobTitle"],
      newRole: result.role,
      newStatus: result.status,
    },
  });

  revalidatePath(staffPath);
  redirect(`${staffPath}?status=created`);
}

export async function updateStaffMembershipRoleAction(payload: FormData) {
  await requireOwner();

  const result = await updateStaffMembershipRole({
    membershipId: getTextValue(payload, "membershipId"),
    role: getTextValue(payload, "role") as UpdateStaffMembershipRoleInput["role"],
  });

  if (result.changed) {
    await writeAuditLog({
      clinicId: result.clinicId,
      actorMembershipId: result.actorMembershipId,
      entityType: "staffMembership",
      entityId: result.membershipId,
      action: "role_changed",
      summary: "Changed staff membership role.",
      metadata: {
        changedFields: ["role"],
        previousRole: result.previousRole,
        newRole: result.newRole,
      },
    });
  }

  revalidatePath(staffPath);
  redirect(`${staffPath}?status=role-updated`);
}

export async function updateStaffMembershipStatusAction(payload: FormData) {
  await requireOwner();

  const result = await updateStaffMembershipStatus({
    membershipId: getTextValue(payload, "membershipId"),
    status: getTextValue(
      payload,
      "status",
    ) as UpdateStaffMembershipStatusInput["status"],
  });

  if (result.changed) {
    await writeAuditLog({
      clinicId: result.clinicId,
      actorMembershipId: result.actorMembershipId,
      entityType: "staffMembership",
      entityId: result.membershipId,
      action: "status_changed",
      summary: "Changed staff membership status.",
      metadata: {
        changedFields: ["status"],
        previousStatus: result.previousStatus,
        newStatus: result.newStatus,
      },
    });
  }

  revalidatePath(staffPath);
  redirect(`${staffPath}?status=status-updated`);
}
