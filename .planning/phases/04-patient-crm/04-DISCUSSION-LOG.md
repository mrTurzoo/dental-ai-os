# Phase 4: Patient CRM - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md - this log preserves the alternatives considered.

**Date:** 2026-04-25T17:56:30.2613503+06:00
**Phase:** 04-Patient CRM
**Areas discussed:** Patient Profile Shape, List And Search Workflow, Patient Detail Layout, Create Edit And Archive Behavior

---

## Patient Profile Shape

| Option | Description | Selected |
|--------|-------------|----------|
| Core operational profile | Store name, DOB, sex, phone, email, address, status, external reference, and short notes. | yes |
| Ultra-minimal profile | Store name, DOB, contact, and status only. | |
| Expanded intake | Store core fields plus tags, preferences, or medical-history-style notes. | |

**User's choice:** Core operational profile.
**Notes:** Phase 4 should cover operational patient identity and contact fields without expanding into advanced intake or medical history.

| Option | Description | Selected |
|--------|-------------|----------|
| Short operational note | Allow one short note field with validation and demo-only expectations. | yes |
| No notes | Use structured fields only in Phase 4. | |
| Richer notes | Allow broader front-desk and clinical context notes. | |

**User's choice:** Short operational note.
**Notes:** Notes should stay narrow and validated to reduce sensitive free-text exposure.

| Option | Description | Selected |
|--------|-------------|----------|
| ACTIVE and ARCHIVED | Use the simplest lifecycle needed for MVP archive behavior. | yes |
| ACTIVE, INACTIVE, ARCHIVED | Add inactive separate from archive. | |
| Workflow statuses | Add NEW, NEEDS_FOLLOW_UP, and similar workflow states. | |

**User's choice:** ACTIVE and ARCHIVED.
**Notes:** Keep lifecycle simple and non-destructive.

| Option | Description | Selected |
|--------|-------------|----------|
| Optional externalReference | Add optional clinic-local demo chart/account number. | yes |
| System IDs only | Do not expose local chart/account identifiers. | |
| Required externalReference | Require a clinic-local patient identifier. | |

**User's choice:** Optional externalReference.
**Notes:** Useful for demo workflow and search, but not required for every record.

---

## List And Search Workflow

| Option | Description | Selected |
|--------|-------------|----------|
| Searchable table/directory | Compact operational rows for scanning and search. | yes |
| Intake-first workspace | Emphasize patient creation above the list. | |
| Card grid | Show patient summaries in cards. | |

**User's choice:** Searchable table/directory.
**Notes:** `/patients` should feel like a daily-use operations directory.

| Option | Description | Selected |
|--------|-------------|----------|
| Full operational row | Name, DOB/age cue, phone/email, status, external reference, updated date. | yes |
| Minimal row | Name, contact, and status only. | |
| Notes preview row | Include notes preview in the list. | |

**User's choice:** Full operational row.
**Notes:** Do not include notes preview in the list.

| Option | Description | Selected |
|--------|-------------|----------|
| Server-side search | Query by name, contact, and external reference, with archived hidden by default. | yes |
| Client-side filtering | Load a clinic list and filter in the browser. | |
| Separate search page | Search before showing any results. | |

**User's choice:** Server-side search.
**Notes:** Keep search clinic-scoped and aligned with server-first DAL patterns.

| Option | Description | Selected |
|--------|-------------|----------|
| Explicit archived filter/view | Hide archived patients by default. | yes |
| Always visible | Show archived records with a badge in the default list. | |
| Database/audit only | Retain archive state but do not show archived patients in UI. | |

**User's choice:** Explicit archived filter/view.
**Notes:** Archived patients should remain retrievable without cluttering active workflows.

---

## Patient Detail Layout

| Option | Description | Selected |
|--------|-------------|----------|
| Profile summary first | Show profile summary, then future operational context panels. | yes |
| Timeline first | Lead with timeline/activity feed. | |
| Edit form first | Lead with editable fields. | |

**User's choice:** Profile summary first.
**Notes:** Detail should support quick review before downstream modules exist.

| Option | Description | Selected |
|--------|-------------|----------|
| Readiness/empty panels | Show appointments, treatments, billing, and AI as honest empty/readiness panels with no fake counts or links. | yes |
| Hide future modules | Do not show future linkage until implemented. | |
| Disabled links/placeholders | Show disabled future module links. | |

**User's choice:** Readiness/empty panels.
**Notes:** Carry forward Phase 3 honesty around unavailable modules.

| Option | Description | Selected |
|--------|-------------|----------|
| No audit preview | Capture events for Phase 9, but do not add patient activity UI now. | yes |
| Audit activity list | Show a small list of patient audit entries. | |
| Updated metadata only | Show last updated metadata without activity framing. | |

**User's choice:** No audit preview.
**Notes:** Audit capture is required, but audit viewing remains Phase 9.

| Option | Description | Selected |
|--------|-------------|----------|
| Detail actions by permission | `patients.write` can edit/archive; read-only roles get view-only detail. | yes |
| Inline edit | Edit directly on the detail page. | |
| Separate routes only | No action controls on detail. | |

**User's choice:** Detail actions by permission.
**Notes:** Detail controls must respect capability checks.

---

## Create Edit And Archive Behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Dedicated new page | Create patient at `/patients/new` with a focused form. | yes |
| Inline list form | Create above the patient list. | |
| Modal or drawer | Create from a list overlay. | |

**User's choice:** Dedicated new page.
**Notes:** Keep creation focused and route-based.

| Option | Description | Selected |
|--------|-------------|----------|
| Dedicated edit page | Edit patient at `/patients/[id]/edit`. | yes |
| Inline editable detail | Edit sections directly on patient detail. | |
| Embedded same form | Put the form directly on detail. | |

**User's choice:** Dedicated edit page.
**Notes:** Create and edit can share form structure internally.

| Option | Description | Selected |
|--------|-------------|----------|
| Return to archived detail | After archive, show patient detail with archived status and limited actions. | yes |
| Return to patient list | Redirect to list with success notice. | |
| Return to archived filter | Redirect to archived view. | |

**User's choice:** Return to archived detail.
**Notes:** Make the retained archived state visible after mutation.

| Option | Description | Selected |
|--------|-------------|----------|
| Minimal changed metadata | Audit changed field names, previous/new status for archive, and correlation IDs if available. | yes |
| Full snapshots | Store before/after patient snapshots. | |
| IDs only | Store only action/entity IDs with no changed-field metadata. | |

**User's choice:** Minimal changed metadata.
**Notes:** Do not store patient content snapshots in audit metadata.

---

## the agent's Discretion

- Exact enum and field names, as long as the selected lifecycle, tenant, and privacy rules are preserved.
- Exact responsive implementation for patient list on mobile.
- Exact wording for empty states, readiness panels, notices, and validation messages.

## Deferred Ideas

- Appointment scheduling and patient-linked schedule views - Phase 5.
- Treatment records and clinical notes - Phase 6.
- Billing workflows - Phase 7.
- AI patient-related draft assistance - Phase 8.
- Audit/activity viewing UI - Phase 9.
- Patient portal, file uploads, imaging, and advanced medical history authoring - out of MVP scope.
