import { requireOwner } from "@/lib/auth/require-owner";

import {
  createStaffMembershipAction,
  getStaffRolesPageData,
  updateStaffMembershipRoleAction,
  updateStaffMembershipStatusAction,
} from "./actions";

type StaffRolesPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const roleOptions = [
  { value: "CLINIC_OWNER", label: "Clinic Owner" },
  { value: "DENTIST", label: "Dentist" },
  { value: "RECEPTIONIST", label: "Receptionist" },
  { value: "DENTAL_ASSISTANT", label: "Dental Assistant" },
  { value: "BILLING_ADMIN", label: "Billing Admin" },
] as const;

const notices = {
  created: "Staff membership created.",
  "role-updated": "Staff role saved.",
  "status-updated": "Staff status saved.",
} as const;

function readStatus(value: string | string[] | undefined) {
  const status = Array.isArray(value) ? value[0] : value;

  if (status === "created" || status === "role-updated" || status === "status-updated") {
    return status;
  }

  return null;
}

function formatRole(role: string) {
  return role
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatStatus(status: string) {
  return status.charAt(0) + status.slice(1).toLowerCase();
}

export default async function StaffRolesPage({
  searchParams,
}: StaffRolesPageProps) {
  await requireOwner();

  const query: Record<string, string | string[] | undefined> = searchParams
    ? await searchParams
    : {};
  const status = readStatus(query.status);
  const data = await getStaffRolesPageData();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <header className="border-b border-slate-200 bg-white px-5 py-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase text-emerald-700">
                Owner workspace
              </p>
              <h1 className="mt-1 text-2xl font-semibold text-slate-950">
                Staff Roles
              </h1>
            </div>
            <p className="text-sm text-slate-600">
              {data.staff.length} current clinic memberships
            </p>
          </div>
        </header>

        {status ? (
          <section className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            {notices[status]}
          </section>
        ) : null}

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-950">
              Create staff membership
            </h2>
          </div>
          <form
            action={createStaffMembershipAction}
            className="grid gap-4 px-5 py-5 md:grid-cols-2 xl:grid-cols-[1fr_1fr_0.9fr_0.9fr_auto]"
          >
            <label className="space-y-1.5">
              <span className="text-sm font-medium text-slate-700">name</span>
              <input
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                name="name"
                required
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-sm font-medium text-slate-700">email</span>
              <input
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                name="email"
                required
                type="email"
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-sm font-medium text-slate-700">role</span>
              <select
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                name="role"
                required
              >
                {roleOptions.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5">
              <span className="text-sm font-medium text-slate-700">jobTitle</span>
              <input
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                name="jobTitle"
              />
            </label>
            <div className="flex items-end">
              <button
                className="h-10 w-full rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-emerald-700"
                type="submit"
              >
                Create
              </button>
            </div>
          </form>
        </section>

        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-950">
              Current staff
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-100 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">name</th>
                  <th className="px-4 py-3">email</th>
                  <th className="px-4 py-3">jobTitle</th>
                  <th className="px-4 py-3">role</th>
                  <th className="px-4 py-3">status</th>
                  <th className="px-4 py-3">Role control</th>
                  <th className="px-4 py-3">Status control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.staff.map((member) => (
                  <tr key={member.membershipId} className="align-top">
                    <td className="px-4 py-4 font-medium text-slate-950">
                      {member.name}
                    </td>
                    <td className="px-4 py-4 text-slate-700">{member.email}</td>
                    <td className="px-4 py-4 text-slate-700">
                      {member.jobTitle || "Unassigned"}
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      {formatRole(member.role)}
                    </td>
                    <td className="px-4 py-4">
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700">
                        {formatStatus(member.status)}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <form
                        action={updateStaffMembershipRoleAction}
                        className="flex min-w-52 gap-2"
                      >
                        <input
                          name="membershipId"
                          type="hidden"
                          value={member.membershipId}
                        />
                        <select
                          className="h-9 min-w-36 rounded-md border border-slate-300 bg-white px-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                          defaultValue={member.role}
                          name="role"
                        >
                          {roleOptions.map((role) => (
                            <option key={role.value} value={role.value}>
                              {role.label}
                            </option>
                          ))}
                        </select>
                        <button
                          className="h-9 rounded-md border border-slate-300 px-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700"
                          type="submit"
                        >
                          Save
                        </button>
                      </form>
                    </td>
                    <td className="px-4 py-4">
                      {member.status === "ACTIVE" ? (
                        <form action={updateStaffMembershipStatusAction}>
                          <input
                            name="membershipId"
                            type="hidden"
                            value={member.membershipId}
                          />
                          <input name="status" type="hidden" value="INACTIVE" />
                          <button
                            className="h-9 rounded-md border border-amber-300 px-3 text-sm font-semibold text-amber-800 transition hover:bg-amber-50"
                            name="intent"
                            type="submit"
                            value="deactivate"
                          >
                            Deactivate
                          </button>
                        </form>
                      ) : member.status === "INACTIVE" ? (
                        <form action={updateStaffMembershipStatusAction}>
                          <input
                            name="membershipId"
                            type="hidden"
                            value={member.membershipId}
                          />
                          <input name="status" type="hidden" value="ACTIVE" />
                          <button
                            className="h-9 rounded-md border border-emerald-300 px-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
                            name="intent"
                            type="submit"
                            value="reactivate"
                          >
                            Reactivate
                          </button>
                        </form>
                      ) : (
                        <span className="text-sm text-slate-500">
                          No action
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {data.staff.length === 0 ? (
                  <tr>
                    <td
                      className="px-4 py-8 text-center text-sm text-slate-500"
                      colSpan={7}
                    >
                      No staff memberships found.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
