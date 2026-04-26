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
| 05-01-01 | 01 | 1 | APT-01, APT-04 | schema/static | `npx prisma validate && rg "model Appointment|enum AppointmentStatus|createdByMembershipId|patientId" prisma/schema.prisma` | No, Plan 05-01 creates it | pending |
| 05-01-02 | 01 | 1 | APT-04 | static + manual DB smoke | `rg "clinicId: access\\.clinicId|PatientStatus\\.ACTIVE|assignedStaffMembershipId|findFirst" src/lib/appointments` | No, Plan 05-01 creates it | pending |
| 05-02-01 | 02 | 2 | APT-01, APT-02 | static + manual UI smoke | `rg "createAppointment|rescheduleAppointment|cancelAppointment|updateAppointmentStatus|appointment.status_changed" src/lib src/app/appointments` | No, Plan 05-02 creates it | pending |
| 05-02-02 | 02 | 2 | APT-02 | static | `rg "canTransitionAppointmentStatus|canRescheduleAppointment|COMPLETED|CANCELLED|NO_SHOW" src/lib/appointments` | No, Plan 05-02 creates it | pending |
| 05-03-01 | 03 | 3 | APT-03 | static + manual UI smoke | `rg "appointments.read|scheduledStartAt|nearTerm|today" src/lib src/app/appointments` | No, Plan 05-03 creates it | pending |
| 05-03-02 | 03 | 3 | APT-03 | static | `rg "getPatientAppointmentHistory|upcoming|recent" src/lib src/app/patients` | No, Plan 05-03 creates it | pending |
| 05-04-01 | 04 | 4 | APT-01, APT-02, APT-03, APT-04 | final gate | `npm run lint && npx prisma validate` | Existing scripts | pending |

---

## Wave 0 Requirements

- [ ] Resolve current generated `.next/dev/types` syntax errors so `npx tsc --noEmit --pretty false` can become a reliable gate.
- [ ] Ensure PostgreSQL is reachable before migration, seed, or DB-backed smoke validation.
- [ ] Add appointment static guards or targeted tests once `src/lib/appointments` exists.
- [ ] Create manual smoke checklist covering owner/receptionist write access, dentist/assistant read-only access, billing admin appointment denial, archived-patient rejection, outside-hours rejection, overlap rejection, terminal-status guards, and redacted audit metadata.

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

**Approval:** approved 2026-04-26 for planning; execution must update task statuses as checks run.
