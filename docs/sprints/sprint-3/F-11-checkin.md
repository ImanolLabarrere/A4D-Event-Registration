# F-11 Participant check-in — v1.0
Requirements: FR-11, BR-07, D-08, D-16, NFR-01, NFR-07, R-01 | Depends on: F-04 | Owner: A | Reviewer: B

## 1. Behavior and workflow
During or at an event, the owning organizer records the attendance check-in of a confirmed participant (`checkedInAt` timestamp). Check-in applies strictly to `CONFIRMED` registrations on `PUBLISHED` events owned by the caller. Duplicate check-ins are rejected with `409 ALREADY_CHECKED_IN`.

## 2. Business rules, validation, failures
1. **Validation & Lookup:** Validate `:id` (eventId) and `:regId` (registrationId) as UUIDs inside a check. Load `Event` by `:id`. If malformed UUID, event does not exist, or `event.organizerId !== req.user.id`: return `404 NOT_FOUND` (`BR-07`).
2. **Published state check (`D-16`):** If `event.status !== "PUBLISHED"`: return `409 EVENT_NOT_PUBLISHED`.
3. **Registration ownership within event:** Load `Registration` by `:regId` where `eventId === event.id`. If not found (including when registration belongs to a different event): return `404 NOT_FOUND`.
4. **Status eligibility (`D-16`):** If `registration.status !== "CONFIRMED"` (`WAITLISTED` or `CANCELLED`): return `409 NOT_CONFIRMED`.
5. **Duplicate guard:** If `registration.checkedInAt !== null`: return `409 ALREADY_CHECKED_IN`.
6. **Persist check-in:** Update `registration.checkedInAt = new Date()`, return `200 OK`.

## 3. Permissions
| Caller | `POST /api/events/:id/registrations/:regId/check-in` |
|---|---|
| Anonymous | `401 UNAUTHENTICATED` |
| Participant | `403 FORBIDDEN` |
| Organizer, owner | `200 OK` (or `404` reg missing / `409` eligibility/duplicate) |
| Organizer, non-owner or unknown/malformed ID | `404 NOT_FOUND` |

## 4. Layer impact (UI / API / Data)
- **UI:** Organizer "Event registrations" view shows a Check-in button next to each `CONFIRMED` participant and displays the timestamp badge once checked in.
- **API:** `POST /api/events/:id/registrations/:regId/check-in` (no body):
  - `200 OK`: `{ "id", "eventId", "status": "CONFIRMED", "checkedInAt": string, "participant": { "id", "email" } }`
  - `401`, `403`, `404`, `409 EVENT_NOT_PUBLISHED`, `409 NOT_CONFIRMED`, `409 ALREADY_CHECKED_IN`.
- **Data:** Nullable `Registration.checkedInAt` (`DateTime?`) added in the Sprint 2 Prisma migration.

## 5. Acceptance criteria
| AC | Criterion | Observable outcome |
|---|---|---|
| AC-1101 | Owning organizer checks in a `CONFIRMED` registration on a `PUBLISHED` event | `200 OK`, `checkedInAt` set to ISO timestamp and persisted in DB |
| AC-1102 | Owning organizer attempts to check in the same registration twice | `409 ALREADY_CHECKED_IN`, original `checkedInAt` preserved |
| AC-1103 | Organizer attempts check-in on `WAITLISTED` or `CANCELLED` registration | `409 NOT_CONFIRMED`, `checkedInAt` remains `null` |
| AC-1104 | Organizer attempts check-in on a `DRAFT` event | `409 EVENT_NOT_PUBLISHED` |
| AC-1105 | Organizer 2 checks in participant on Organizer 1's event, or regId belongs to another event | `404 NOT_FOUND`, zero participant data leaked |
| AC-1106 | Participant or anonymous caller calls check-in endpoint | `403 FORBIDDEN` (participant) / `401 UNAUTHENTICATED` (anonymous) |
| AC-1107 | Response privacy (`NFR-07`) | Participant object contains only `id` and `email` (no `passwordHash`, role, SQL, or stack trace) |

## 6. Software Test Specification (STS)
| TEST | AC | Level | Precondition / input | Action | Expected result |
|---|---|---|---|---|---|
| TEST-1101 | AC-1101, 1102, 1103, 1104 | Unit | `canCheckIn({ eventStatus, regStatus, checkedInAt })` | Call with DRAFT, WAITLISTED, CANCELLED, already checked-in, valid CONFIRMED | `"EVENT_NOT_PUBLISHED"`, `"NOT_CONFIRMED"`, `"NOT_CONFIRMED"`, `"ALREADY_CHECKED_IN"`, `"OK"` |
| TEST-1102 | AC-1101, 1107 | API/DB | Published event, `CONFIRMED` reg | Owner `POST .../check-in` | `200`, `checkedInAt` non-null & persisted, no secret keys |
| TEST-1103 | AC-1102 | API/DB | Already checked-in reg | Owner `POST .../check-in` again | `409 ALREADY_CHECKED_IN`, timestamp unchanged |
| TEST-1104 | AC-1103 | API/DB | `WAITLISTED` reg & `CANCELLED` reg | Owner `POST .../check-in` | `409 NOT_CONFIRMED` for both |
| TEST-1105 | AC-1104 | API/DB | `DRAFT` event | Owner `POST .../check-in` | `409 EVENT_NOT_PUBLISHED` |
| TEST-1106 | AC-1105 | API/DB | Event owned by Org 1; reg from Event B | Org 2 calls check-in; Org 1 calls with mismatched `regId` or unknown UUID | Identical `404 NOT_FOUND` |
| TEST-1107 | AC-1106 | API | Participant; Anonymous | `POST .../check-in` | `403`; `401` |

## 7. Definition of Done
Implemented and verified during Deliverable 2 (`Sprint 3 working progress`) with RED -> GREEN output saved in `docs/evidence/F-11-red.txt` & `F-11-green.txt`, PR reviewed by teammate (`@ImanolLabarrere`), and merged to `staging`/`main`.

## Revision history
| Version | Date | Author | Justification |
|---|---|---|---|
| 1.0 | 2026-12-10 | B | Initial Sprint 3 contract authored in Deliverable 2 before implementation |
