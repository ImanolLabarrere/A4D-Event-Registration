# F-09 Edit an event — v1.0
Requirements: FR-09, BR-01, BR-02, BR-07, Q-01, D-08, D-14, NFR-01, NFR-07, R-01 | Depends on: F-02 | Owner: B | Reviewer: A

## 1. Behavior and workflow
An authenticated organizer edits one of their own events (`title`, `startsAt`, `capacity`, and/or `registrationDeadline`). Ownership (`BR-07`), capacity bounds (`BR-01`), published-event future date constraint (`BR-02`), deadline ordering (`F-10`), and resolved question `Q-01` (`capacity >= confirmedCount`) are enforced server-side inside a database transaction (`SELECT ... FOR UPDATE`).

## 2. Business rules, validation, failures
1. **Payload validation (zod):** Partial update `{ title?, startsAt?, capacity?, registrationDeadline? }` where **at least one** editable field must be present (else `400 VALIDATION_ERROR`).
   - `title`: trimmed string, `1..120` chars.
   - `startsAt`: valid ISO-8601 date-time with offset (`Z` or `+-HH:MM`).
   - `capacity`: integer `1..10000` (`BR-01`).
   - `registrationDeadline`: ISO-8601 date-time or `null` (handled alongside `F-10`).
   - Server-owned fields (`id`, `status`, `organizerId`) in request body are ignored (`R-01`).
2. **Ownership & existence (`BR-07` / `D-08`):**
   - Validate `:id` as UUID; load event inside transaction with `SELECT ... FOR UPDATE`.
   - If malformed UUID, not found, or `event.organizerId !== req.user.id`: return `404 NOT_FOUND`.
3. **State & invariant checks:**
   - If `event.status === "PUBLISHED"` and resulting `startsAt <= now`: return `409 EVENT_IN_PAST` (`BR-02` — cannot move a published event into the past). Draft events MAY have any valid `startsAt` (checked at publish time).
   - **Resolution of `Q-01`:** Count `CONFIRMED` registrations (`confirmedCount`). If updated `capacity < confirmedCount`: return `409 CAPACITY_BELOW_CONFIRMED`.
   - **Deadline invariant (`F-10`):** If resulting `registrationDeadline != null` and `registrationDeadline > resultingStartsAt`: return `400 VALIDATION_ERROR`.
   - Per `D-14`, if lowering `capacity` leaves existing `WAITLISTED` entries above `floor(0.2 * capacity)`, existing waitlisted rows stay intact (new waitlist signups are blocked until below the new cap).

## 3. Permissions
| Caller | `PATCH /api/events/:id` |
|---|---|
| Anonymous | `401 UNAUTHENTICATED` |
| Participant | `403 FORBIDDEN` |
| Organizer, owner | `200 OK` (or `400` / `409`) |
| Organizer, non-owner or unknown/malformed id | `404 NOT_FOUND` |

## 4. Layer impact (UI / API / Data)
- **UI:** Organizer "My events" / event detail edit form pre-fills `title`, `startsAt`, `capacity`, `registrationDeadline`; submits `PATCH /api/events/:id`; displays `409 CAPACITY_BELOW_CONFIRMED` or `400` validation banner.
- **API:** `PATCH /api/events/:id` returning `200 { "id", "title", "startsAt", "capacity", "status", "registrationDeadline", "organizerId" }`.
- **Data:** Uses existing `Event` columns + `registrationDeadline` added in the Sprint 2 migration.

## 5. Acceptance criteria
| AC | Criterion | Observable outcome |
|---|---|---|
| AC-901 | Organizer edits `title`, `startsAt`, `capacity` of own draft or published event | `200 OK`, updated fields persisted in PostgreSQL |
| AC-902 | Organizer reduces `capacity` down to `confirmedCount` (exact boundary) | `200 OK`, persisted |
| AC-903 | Organizer attempts to reduce `capacity` strictly below `confirmedCount` (`Q-01`) | `409 CAPACITY_BELOW_CONFIRMED`, capacity unchanged |
| AC-904 | Organizer tries to move a `PUBLISHED` event `startsAt` into the past | `409 EVENT_IN_PAST`, `startsAt` unchanged |
| AC-905 | Invalid fields (`capacity: 0`, empty title, empty body `{}`) | `400 VALIDATION_ERROR`, nothing changed |
| AC-906 | Another organizer edits event, or unknown/malformed ID | `404 NOT_FOUND`, original event untouched |
| AC-907 | Participant or anonymous caller edits event | `403 FORBIDDEN` (participant) / `401 UNAUTHENTICATED` (anonymous) |
| AC-908 | Client passes `organizerId` or `status` in body | Ignored; owner and status remain unchanged |

## 6. Software Test Specification (STS)
| TEST | AC | Level | Precondition / input | Action | Expected result |
|---|---|---|---|---|---|
| TEST-901 | AC-905 | Unit | `updateEventSchema` & `validateEditRules(...)` | Empty `{}`, `capacity: 0`, `capacity < confirmedCount`, `deadline > startsAt` | Rejected cleanly |
| TEST-902 | AC-901 | API/DB | Organizer owns draft & published event | `PATCH /api/events/:id` with new title/date/capacity | `200`, DB row updated |
| TEST-903 | AC-902, 903 | API/DB | Published event with 3 `CONFIRMED` regs | `PATCH` `capacity: 3`; then `PATCH` `capacity: 2` | `200`; then `409 CAPACITY_BELOW_CONFIRMED` (capacity stays 3) |
| TEST-904 | AC-904 | API/DB | Published event; Draft event | `PATCH` past `startsAt` on published vs draft | `409 EVENT_IN_PAST` on published; `200` on draft |
| TEST-905 | AC-906 | API/DB | Event owned by Org 1 | Org 2 `PATCH`es it; Org 1 `PATCH`es random UUID and `"abc"` | Identical `404 NOT_FOUND`, event untouched |
| TEST-906 | AC-907, 908 | API/DB | Participant; Anonymous; Owner sending `status:"DRAFT"` | `PATCH /api/events/:id` | `403`, `401`, and `200` with status unchanged |

## 7. Definition of Done
Contract written before implementation (`v1.0`), automated RED -> GREEN evidence saved in `docs/evidence/F-09-red.txt` & `F-09-green.txt`, PR reviewed by teammate (`@hoshiiiix`) and merged into `staging`.

## Revision history
| Version | Date | Author | Justification |
|---|---|---|---|
| 1.0 | 2026-12-10 | B | Initial Sprint 2 contract resolving `Q-01` before implementation |
