# F-12 Attendance report — v1.0
Requirements: FR-12, BR-07, D-08, NFR-01, NFR-07, R-01 | Depends on: F-11 | Owner: A | Reviewer: B

> **Deliverable 2 Status:** **Planned (Contract & STS specified here; implementation & verification scheduled for Sprint 3 completion by 13 December).**

## 1. Behavior and workflow
An authenticated organizer views the attendance summary and attendee breakdown for one of their own events. Counts are computed directly from the `Registration` table (`CONFIRMED`, checked-in where `checkedInAt != null`, absent where `CONFIRMED && checkedInAt == null`, `WAITLISTED`, `CANCELLED`), and the attendance rate is computed safely (`0` when `confirmedCount === 0`, otherwise rounded/decimal ratio `checkedInCount / confirmedCount`).

## 2. Business rules, validation, failures
1. Validate `:id` as UUID; load `Event` by `:id`. If malformed UUID, missing, or `event.organizerId !== req.user.id`: return `404 NOT_FOUND` (`BR-07`).
2. Compute counts from `Registration` rows for `eventId`:
   - `confirmedCount`: count where `status === "CONFIRMED"`
   - `checkedInCount`: count where `status === "CONFIRMED" && checkedInAt !== null`
   - `absentCount`: `confirmedCount - checkedInCount`
   - `waitlistedCount`: count where `status === "WAITLISTED"`
   - `cancelledCount`: count where `status === "CANCELLED"`
   - `attendanceRate`: `confirmedCount === 0 ? 0 : Number(((checkedInCount / confirmedCount) * 100).toFixed(2))` (percentage `0..100`)
3. Return `attendees` list covering `CONFIRMED` registrations ordered by `createdAt` ascending, exposing only `registrationId`, `checkedInAt`, and `participant: { id, email }` (`NFR-07`).

## 3. Permissions
| Caller | `GET /api/events/:id/attendance` |
|---|---|
| Anonymous | `401 UNAUTHENTICATED` |
| Participant | `403 FORBIDDEN` |
| Organizer, owner | `200 OK` |
| Organizer, non-owner or unknown/malformed id | `404 NOT_FOUND` |

## 4. Layer impact (UI / API / Data)
- **UI:** Organizer "Attendance Report" page displays KPI cards (`Confirmed`, `Checked-in`, `Absent`, `Attendance %`, `Waitlisted`, `Cancelled`) and an attendee table showing check-in status & timestamps.
- **API:** `GET /api/events/:id/attendance` (no body):
  - `200 OK`: `{ "event": { "id", "title", "startsAt", "capacity" }, "summary": { "confirmedCount", "checkedInCount", "absentCount", "waitlistedCount", "cancelledCount", "attendanceRate" }, "attendees": [ { "registrationId", "checkedInAt": string | null, "participant": { "id", "email" } } ] }`
  - `401`, `403`, `404`.
- **Data:** No new schema changes beyond `Registration.checkedInAt` and `RegStatus` introduced for Sprint 2 & `F-11`.

## 5. Acceptance criteria
| AC | Criterion | Observable outcome |
|---|---|---|
| AC-1201 | Organizer views attendance report with mixed confirmed, checked-in, waitlisted, and cancelled registrations | `200 OK` with exact computed counts, `attendanceRate`, and `CONFIRMED` attendees ordered by `createdAt` |
| AC-1202 | Event with zero confirmed registrations | `200 OK`, all counts `0`, `attendanceRate: 0`, `attendees: []` (no divide-by-zero `NaN`) |
| AC-1203 | Another organizer requests attendance report, or unknown/malformed id | `404 NOT_FOUND`, zero participant data leaked |
| AC-1204 | Participant or anonymous caller requests report | `403 FORBIDDEN` / `401 UNAUTHENTICATED` |
| AC-1205 | Response privacy (`NFR-07`) | Zero `passwordHash`, role, or session tokens exposed |

## 6. Software Test Specification (STS)
| TEST | AC | Level | Precondition / input | Action | Expected result |
|---|---|---|---|---|---|
| TEST-1201 | AC-1201, 1202 | Unit | `computeAttendanceSummary(registrations)` | Call with `(0 confirmed)` and `(4 confirmed, 3 checked-in, 1 waitlisted, 1 cancelled)` | `attendanceRate: 0`; then `{ confirmedCount: 4, checkedInCount: 3, absentCount: 1, waitlistedCount: 1, cancelledCount: 1, attendanceRate: 75 }` |
| TEST-1202 | AC-1201, 1205 | API/DB | Event owned by Org 1 with checked-in, absent, waitlisted, and cancelled regs | Org 1 `GET /api/events/:id/attendance` | `200`, accurate summary and attendee rows, no sensitive fields |
| TEST-1203 | AC-1202 | API/DB | Empty event owned by Org 1 | Org 1 `GET /api/events/:id/attendance` | `200`, `attendanceRate: 0`, `attendees: []` |
| TEST-1204 | AC-1203 | API/DB | Event owned by Org 1 | Org 2 calls; Org 1 calls unknown UUID and `"bad"` | Identical `404 NOT_FOUND` |
| TEST-1205 | AC-1204 | API | Participant; Anonymous | `GET /api/events/:id/attendance` | `403`; `401` |

## 7. Definition of Done
**IMPLEMENTED & VERIFIED (`v3.0`, 2026-12-11):**
- Implemented `computeAttendanceSummary` (`src/server/registrations/rules.ts`) and `GET /api/events/:id/attendance` (`src/server/events/router.ts`).
- Executed TDD suite `TEST-1201..1205` (`tests/unit/attendance-unit.test.ts` + `tests/integration/attendance.test.ts`, 7/7 tests passing) with saved RED (`docs/evidence/F-12-red.txt`) and GREEN (`docs/evidence/F-12-green.txt`) evidence.
- Verified end-to-end inside `tests/integration/regression-sprint3.test.ts` (`REG-S3-01`, `REG-S3-03`, `REG-S3-04`) and interactive Web UI (`src/server/ui.ts`, Playwright `E2E-05`).

## Revision history
| Version | Date | Author | Justification |
|---|---|---|---|
| 1.0 | 2026-12-10 | B | Initial Sprint 3 contract authored in Deliverable 2 prior to implementation |
| 1.1 | 2026-12-11 | B | Implemented `F-12`, captured RED/GREEN TDD evidence (`TEST-1201..1205`), and verified in UI/regression |
