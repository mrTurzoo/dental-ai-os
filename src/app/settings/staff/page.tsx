import Link from "next/link";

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

const fieldClassName =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

const labelClassName = "space-y-1.5";

const labelTextClassName = "text-sm font-medium text-slate-700";

const secondaryButtonClassName =
  "inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200";

function readStatus(value: string | string[] | undefined) {
  const status = Array.isArray(value) ? value[0] : value;

  if (
    status === "created" ||
    status === "role-updated" ||
    status === "status-updated"
  ) {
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
  const activeStaffCount = data.staff.filter(
    (member) => member.status === "ACTIVE",
  ).length;

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(8,145,178,0.08),_transparent_34%),linear-gradient(180deg,_#f8fbfa_0%,_#eef7f3_100%)] text-slate-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-sm backdrop-blur">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700 ring-1 ring-emerald-200">
                Owner-only admin
              </span>
              <div className="space-y-2">
                <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
                  Staff Roles
                </h1>
                <p className="max-w-3xl text-sm leading-6 text-slate-600">
                  Create clinic staff memberships and manage role or lifecycle
                  changes from one controlled workspace.
                </p>
              </div>
            </div>

            <div className="grid gap-3 text-sm text-slate-600 sm:grid-cols-2 lg:min-w-80">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
                  Memberships
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {data.staff.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
                  Active
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {activeStaffCount}
                </p>
              </div>
            </div>
          </div>
        </header>

        {status ? (
          <section
            aria-live="polite"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
            role="status"
          >
            {notices[status]}
          </section>
        ) : null}

        <section className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm shadow-sm sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-slate-900">
              Owner-only role and lifecycle controls
            </p>
            <p className="mt-1 text-slate-600">
              Use these controls for authorized staff membership changes only.
            </p>
          </div>
          <Link
            className="inline-flex w-fit cursor-pointer items-center rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-800 transition-colors duration-200 hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
            href="/settings"
          >
            Back to Settings
          </Link>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold text-slate-900">
              Create Staff Membership
            </h2>
            <p className="text-sm leading-6 text-slate-600">
              Add a clinic staff member with the role they need for their
              operational responsibilities.
            </p>
          </div>

          <form
            action={createStaffMembershipAction}
            className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-[1fr_1fr_0.85fr_0.85fr_auto]"
          >
            <label className={labelClassName}>
              <span className={labelTextClassName}>Full name</span>
              <input
                className={fieldClassName}
                name="name"
                placeholder="Dr. Avery Smith"
                required
              />
            </label>
            <label className={labelClassName}>
              <span className={labelTextClassName}>Email</span>
              <input
                className={fieldClassName}
                name="email"
                placeholder="avery@example.com"
                required
                type="email"
              />
            </label>
            <label className={labelClassName}>
              <span className={labelTextClassName}>Role</span>
              <select className={fieldClassName} name="role" required>
                {roleOptions.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
            </label>
            <label className={labelClassName}>
              <span className={labelTextClassName}>Job title</span>
              <input
                className={fieldClassName}
                name="jobTitle"
                placeholder="Clinical lead"
              />
            </label>
            <div className="flex items-end">
              <button
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                type="submit"
              >
                Create Membership
              </button>
            </div>
          </form>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-1 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Current Staff
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Review membership details before changing role or status.
              </p>
            </div>
            <p className="text-sm font-medium text-slate-600">
              {data.staff.length} total
            </p>
          </div>

          {data.staff.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-sm font-semibold text-slate-900">
                No staff memberships yet
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                Create the first staff membership above to start assigning
                clinic roles.
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-3 p-4 md:hidden">
                {data.staff.map((member) => (
                  <article
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                    key={member.membershipId}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-slate-900">
                          {member.name}
                        </h3>
                        <p className="mt-1 break-all text-sm text-slate-600">
                          {member.email}
                        </p>
                      </div>
                      <span className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700">
                        {formatStatus(member.status)}
                      </span>
                    </div>

                    <dl className="mt-4 grid gap-3 text-sm text-slate-600">
                      <div>
                        <dt className="text-xs uppercase tracking-[0.14em] text-slate-500">
                          Job title
                        </dt>
                        <dd className="mt-1 font-medium text-slate-900">
                          {member.jobTitle || "Unassigned"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs uppercase tracking-[0.14em] text-slate-500">
                          Current role
                        </dt>
                        <dd className="mt-1 font-medium text-slate-900">
                          {formatRole(member.role)}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-4 grid gap-3">
                      <form
                        action={updateStaffMembershipRoleAction}
                        className="grid gap-2"
                      >
                        <input
                          name="membershipId"
                          type="hidden"
                          value={member.membershipId}
                        />
                        <label className={labelClassName}>
                          <span className={labelTextClassName}>Role control</span>
                          <select
                            className={fieldClassName}
                            defaultValue={member.role}
                            name="role"
                          >
                            {roleOptions.map((role) => (
                              <option key={role.value} value={role.value}>
                                {role.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <button className={secondaryButtonClassName} type="submit">
                          Save Role
                        </button>
                      </form>

                      {member.status === "ACTIVE" ? (
                        <form action={updateStaffMembershipStatusAction}>
                          <input
                            name="membershipId"
                            type="hidden"
                            value={member.membershipId}
                          />
                          <input name="status" type="hidden" value="INACTIVE" />
                          <button
                            className="inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-lg border border-amber-300 px-3 text-sm font-semibold text-amber-800 transition-colors duration-200 hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                            name="intent"
                            type="submit"
                            value="deactivate"
                          >
                            Deactivate Membership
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
                            className="inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-lg border border-emerald-300 px-3 text-sm font-semibold text-emerald-800 transition-colors duration-200 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                            name="intent"
                            type="submit"
                            value="reactivate"
                          >
                            Reactivate Membership
                          </button>
                        </form>
                      ) : (
                        <span className="text-sm text-slate-500">No action</span>
                      )}
                    </div>
                  </article>
                ))}
              </div>

              <div className="hidden overflow-x-auto md:block">
                <table className="min-w-full text-left text-sm">
                  <caption className="sr-only">
                    Current clinic staff memberships and owner role controls
                  </caption>
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Job title</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Role control</th>
                      <th className="px-4 py-3">Status control</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {data.staff.map((member) => (
                      <tr
                        className="align-top transition-colors duration-200 hover:bg-slate-50"
                        key={member.membershipId}
                      >
                        <td className="px-4 py-4 font-medium text-slate-950">
                          {member.name}
                        </td>
                        <td className="px-4 py-4 text-slate-700">
                          {member.email}
                        </td>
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
                            className="flex min-w-56 gap-2"
                          >
                            <input
                              name="membershipId"
                              type="hidden"
                              value={member.membershipId}
                            />
                            <select
                              aria-label={`Role for ${member.name}`}
                              className="h-9 min-w-40 rounded-lg border border-slate-300 bg-white px-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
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
                              className={secondaryButtonClassName}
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
                              <input
                                name="status"
                                type="hidden"
                                value="INACTIVE"
                              />
                              <button
                                className="inline-flex h-9 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border border-amber-300 px-3 text-sm font-semibold text-amber-800 transition-colors duration-200 hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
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
                                className="inline-flex h-9 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border border-emerald-300 px-3 text-sm font-semibold text-emerald-800 transition-colors duration-200 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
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
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
