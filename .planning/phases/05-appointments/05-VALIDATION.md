---
phase: 05
slug: appointments
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-04-26
---

# Phase 05 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | No automated test framework installed yet; use lint, Prisma validation, static guards, and manual smoke checks for Phase 5. |
| **Config file** | None detected for Vitest/Jest/Playwright. |
| **Quick run command** | `npm run lint && npx prisma validate` |
| **Full suite command** | `npm run lint && npx prisma validate && npx tsc --noEmit --pretty false` after resolving the generated `.next/dev/types` blocker |
| **Estimated runtime** | ~45-90 seconds once generated type blockers are resolved |

---

## Sampling Rate

- **After every task commit:** Run `npm run lint && npx prisma validate`.
- **After every plan wave:** Run `npm run lint && npx prisma validate`; add `npx tsc --noEmit --pretty false` once the generated `.next/dev/types` syntax blocker is cleared.
- **Before `$gsd-verify-work`:** Lint and Prisma validation must be green; typecheck must be either green or explicitly blocked only by the pre-existing generated `.next/dev/types` issue; manual UAT must cover RBAC, lifecycle, settings validation, overlap validation, and audit redaction.
- **Max feedback latency:** 90 seconds for static feedback once generated blockers are resolved.

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 05-01-01 | 01 | 1 | APT-01, APT-04 | schema/static | `npx prisma validate && rg "model Appointment|enum AppointmentStatus|createdByMembershipId|patientId" prisma/schema.prisma` | Yes | passed |
| 05-01-02 | 01 | 1 | APT-04 | static + manual DB smoke | `rg "clinicId: access\\.clinicId|PatientStatus\\.ACTIVE|assignedStaffMembershipId|findFirst" src/lib/appointments` | Yes | passed (static evidence; manual smoke pending checkpoint) |
| 05-02-01 | 02 | 2 | APT-01, APT-02 | static + manual UI smoke | `rg "createAppointment|rescheduleAppointment|cancelAppointment|updateAppointmentStatus|appointment.status_changed" src/lib src/app/appointments` | Yes | passed (static evidence; manual smoke pending checkpoint) |
| 05-02-02 | 02 | 2 | APT-02 | static | `rg "canTransitionAppointmentStatus|canRescheduleAppointment|COMPLETED|CANCELLED|NO_SHOW" src/lib/appointments` | Yes | passed |
| 05-03-01 | 03 | 3 | APT-03 | static + manual UI smoke | `rg "appointments.read|scheduledStartAt|nearTerm|today" src/lib src/app/appointments` | Yes | passed (static evidence; manual smoke pending checkpoint) |
| 05-03-02 | 03 | 3 | APT-03 | static | `rg "getPatientAppointmentHistory|upcoming|recent" src/lib src/app/patients` | Yes | passed |
| 05-04-01 | 04 | 4 | APT-01, APT-02, APT-03, APT-04 | final gate | `npm run lint && npx prisma validate && node scripts/verify-appointments-static.mjs` | Yes | passed |

---

## Wave 0 Requirements

- [ ] Resolve current generated `.next/dev/types` syntax errors so `npx tsc --noEmit --pretty false` can become a reliable gate.
- [ ] Ensure PostgreSQL is reachable before migration, seed, or DB-backed smoke validation.
- [x] Add appointment static guards or targeted tests once `src/lib/appointments` exists.
- [x] Create manual smoke checklist covering owner/receptionist write access, dentist/assistant read-only access, billing admin appointment denial, archived-patient rejection, outside-hours rejection, overlap rejection, terminal-status guards, and redacted audit metadata.

---

## Phase 5 Automated Evidence

Executed on 2026-04-26 during Plan 05-04:

| Command | Status | Evidence |
|---------|--------|----------|
| `npm run lint` | passed | ESLint completed with exit code 0. |
| `npx prisma validate` | passed | Prisma reported `The schema at prisma\schema.prisma is valid`. |
| `node scripts/verify-appointments-static.mjs` | passed | Printed `Phase 5 appointment static verification passed.` |
| `npx tsc --noEmit --pretty false` | passed | Typecheck completed with exit code 0 after the dev server regenerated `.next/dev/types` and Plan 05-04 fixed the surfaced appointment typing defects. |
| `fetch http://127.0.0.1:3000/` | passed | Dev server returned `200 OK` after local PostgreSQL was started, schema was pushed, and synthetic seed data was loaded. |
| `fetch http://127.0.0.1:3000/appointments` | passed | Dev server returned `200 OK` for the appointment schedule route. |

Hard automated gate for Phase 5 before human smoke is `npm run lint`, `npx prisma validate`, `node scripts/verify-appointments-static.mjs`, and `npx tsc --noEmit --pretty false`; all four passed.

---

## Phase 5 Safety Evidence

Static evidence gathered from `rg` and `scripts/verify-appointments-static.mjs`:

| Contract | Evidence |
|----------|----------|
| Tenant-scoped appointment writes | `src/lib/appointments/appointments.ts` includes repeated `clinicId: access.clinicId` filters for create, update, reschedule, cancel, status, list, detail, and patient history queries. |
| Active patient enforcement | `src/lib/appointments/appointments.ts:548` and `src/lib/appointments/appointments.ts:958` require `PatientStatus.ACTIVE`; `src/app/patients/[id]/page.tsx:206` uses `PatientStatus.ACTIVE` for patient state. |
| Active staff enforcement | `src/lib/appointments/appointments.ts:574` and `src/lib/appointments/appointments.ts:973` require `MembershipStatus.ACTIVE`; dashboard counts also use `MembershipStatus.ACTIVE`. |
| Appointment read RBAC | `src/lib/appointments/appointments.ts:1013`, `src/lib/appointments/appointments.ts:1059`, and `src/lib/appointments/appointments.ts:1169` call `requireCapability("appointments.read")`; dashboard and capability map include `appointments.read`. |
| Appointment write RBAC | `src/lib/appointments/appointments.ts:684`, `742`, `789`, `861`, `904`, and `1037` call `requireCapability("appointments.write")`; dashboard quick actions use `appointments.write` for `/appointments/new`. |
| Audit actions | `src/app/appointments/actions.ts` contains `appointment.created`, `appointment.updated`, `appointment.rescheduled`, `appointment.cancelled`, and `appointment.status_changed`. |
| Audit metadata redaction | `src/app/appointments/actions.ts` writes only `changedFields`, `previousStatus`, and `newStatus`; the static verifier forbids `metadata: input` and `patientName`. |
| No rescheduled lifecycle state | `rg -n "RESCHEDULED" prisma src` returned no matches; `scripts/verify-appointments-static.mjs` contains `RESCHEDULED` only as a forbidden check. |
| Deferred scope absent | `scripts/verify-appointments-static.mjs` forbids `week grid`, `month grid`, `waitlist`, `online booking`, `SMS`, `email automation`, `AI summary`, `billing creation`, and `treatment creation` in implementation files. |

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Owner or receptionist creates an appointment for an active same-clinic patient | APT-01, APT-04 | No browser E2E framework is installed yet | Sign in as demo owner or receptionist, create an appointment inside business hours, confirm the detail page shows the scheduled time and linked patient without exposing cross-clinic data. |
| Dentist and assistant can view but cannot mutate appointment schedule | APT-02, APT-03 | RBAC requires role-specific UI/session smoke | Sign in as dentist and assistant demo users, open `/appointments`, verify read access, and verify create/edit/status controls are absent or denied. |
| Billing admin cannot access appointment schedule by default | APT-03 | Role matrix smoke until automated E2E exists | Sign in as billing admin and verify `/appointments` is denied or absent from working navigation. |
| Archived patients cannot receive new appointments | APT-01, APT-04 | Requires seeded or manually archived patient state | Archive a demo patient, attempt to create an appointment, and verify the server action rejects it. |
| Outside-hours and overlap validation rejects invalid schedules | APT-02, APT-04 | Requires clinic settings and appointment records | Try scheduling outside configured business hours and overlapping active same staff or room appointments; verify both fail with safe validation messages. |
| Audit metadata remains redacted | APT-02, APT-04, AUD-01, AUD-02 | Audit UI ships later; inspect stored event payloads directly | Trigger create, reschedule, cancel, and status change actions; verify metadata contains field names/status tokens/correlation IDs only, not patient names, reasons, notes, room names, or full snapshots. |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies.
- [x] Sampling continuity: no 3 consecutive tasks without automated verify.
- [x] Wave 0 covers all missing infrastructure references.
- [x] No watch-mode flags.
- [x] Feedback latency target < 90s after generated type blockers are resolved.
- [x] `nyquist_compliant: true` set in frontmatter.

**Planning approval:** approved 2026-04-26 for planning.

**UAT result:** approved 2026-04-27.

**Execution approval:** Human smoke verification approved after appointment create-route testing found and resolved the closed-day business-hours parser defect. The fix is recorded in `cc1b0cd fix(05): allow closed-day null business hours`, and `/appointments/new` returned `200` after the correction.
