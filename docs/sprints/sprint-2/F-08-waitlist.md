# F-08 Waiting list and auto-promotion — v1.0
Requirements: FR-08, BR-03, BR-04, BR-08, D-02, D-13, D-14, NFR-01, NFR-03, NFR-07, R-01, R-02 | Depends on: F-04, F-07 | Owner: B | Reviewer: A

## 1. Behavior and workflow
When a published future event reaches full capacity, participants may join its waiting list up to a hard cap of `floor(20% of capacity)` (`BR-08`). Events with capacity `< 5` have `floor(0.2 * capacity) = 0`, meaning zero waiting list capacity. Whenever a `CONFIRMED` registration is cancelled via `F-07`, the system atomically promotes the earliest `WAITLISTED` registration (`createdAt` ascending) to `CONFIRMED` inside the same database transaction.

## 2. Business rules, validation, failures
1. **Waitlist capacity formula (`BR-08`):** `waitlistCapacity(capacity) = Math.floor(capacity * 0.2)`. For `capacity < 5`, result is `0`.
2. **Joining waitlist (`POST /api/events/:id/waitlist`):** Inside a transaction locking the `Event` row with `SELECT ... FOR UPDATE`:
   - Event missing or `DRAFT` (or malformed UUID) -> `404 NOT_FOUND`.
   - `event.startsAt <= now` -> `409 EVENT_IN_PAST`.
   - `event.registrationDeadline && now > event.registrationDeadline` -> `409 REGISTRATION_CLOSED` (`F-10`).
   - Caller already has a registration (`CONFIRMED`, `WAITLISTED`, or `CANCELLED`) -> `409 ALREADY_REGISTERED` (`BR-03` / `D-01`).
   - `confirmedCount < capacity` -> `409 EVENT_NOT_FULL` (caller should use normal registration `F-04`).
   - `waitlistCapacity === 0` or `waitlistedCount >= waitlistCapacity` -> `409 WAITLIST_FULL`.
   - Otherwise create `Registration` with `status: "WAITLISTED"` and return `201 Created`.
3. **FIFO Auto-Promotion on cancellation (`F-07`):**
   - Triggered ONLY when cancelling a `CONFIRMED` registration.
   - Inside the `SELECT ... FOR UPDATE` transaction, if `confirmedCount < capacity` after marking the cancelled row `CANCELLED` (or equivalently before returning): select `findFirst({ where: { eventId, status: "WAITLISTED" }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] })` and update its status to `"CONFIRMED"`.
   -Note: `confirmedCount` MUST NEVER exceed `capacity` (`BR-04`); if an organizer previously reduced capacity? Wait — `Q-01` forbids reducing below `confirmedCount`, so `confirmedCount <= capacity` always holds!
4. **Visibility (`F-03` updates):**
   - `GET /api/events`, `GET /api/events/mine`, `GET /api/events/:id` expose `waitlistedCount`, `waitlistCapacity`, and `remainingWaitlistPlaces = Math.max(0, waitlistCapacity - waitlistedCount)` alongside existing Sprint 1 fields (`confirmedCount`, `remainingPlaces`).
   - `GET /api/events/:id/registrations` (`F-06`) keeps `confirmedCount` counting only `CONFIRMED` rows and also exposes `waitlistedCount`.

## 3. Permissions
| Caller | `POST /api/events/:id/waitlist` |
|---|---|
| Anonymous | `401 UNAUTHENTICATED` |
| Organizer | `403 FORBIDDEN` |
| Participant | `201 WAITLISTED` or `404` (draft/unknown) or `409` (rule rejection) |

## 4. Layer impact (UI / API / Data)
- **UI:** Event detail page shows remaining waitlist spots when `remainingPlaces === 0` and `remainingWaitlistPlaces > 0`, with "Join waiting list" action calling `POST /api/events/:id/waitlist`.
- **API:** `POST /api/events/:id/waitlist` (no body):
  - `201 Created`: `{ "id", "eventId", "status": "WAITLISTED", "createdAt" }`
  - `401`, `403`, `404`, `409 EVENT_IN_PAST`, `409 REGISTRATION_CLOSED`, `409 ALREADY_REGISTERED`, `409 EVENT_NOT_FULL`, `409 WAITLIST_FULL`.
- **Data:** Uses `RegStatus.WAITLISTED` and existing `UNIQUE(eventId, userId)` added in the Sprint 2 Prisma migration.

## 5. Acceptance criteria
| AC | Criterion | Observable outcome |
|---|---|---|
| AC-801 | Waitlist capacity calculation (`BR-08`) | `capacity 1..4 -> 0`; `5..9 -> 1`; `10..14 -> 2`; `25 -> 5` |
| AC-802 | Event with `capacity < 5` at capacity | `POST /api/events/:id/waitlist` returns `409 WAITLIST_FULL`, 0 waitlisted rows |
| AC-803 | Full event (`capacity = 5`, `maxWaitlist = 1`): participant joins waitlist | `201` with `status: "WAITLISTED"`, `waitlistedCount: 1`, `remainingWaitlistPlaces: 0` |
| AC-804 | Second participant tries to join full waitlist | `409 WAITLIST_FULL`, `waitlistedCount` stays 1 |
| AC-805 | Participant joins waitlist when event still has open places | `409 EVENT_NOT_FULL`, nothing stored |
| AC-806 | Two participants on waitlist (`P2` then `P3`); confirmed `P1` cancels (`F-07`) | `P2` (earliest) is promoted to `CONFIRMED`, `P3` remains `WAITLISTED`, `confirmedCount` stays equal to `capacity` |
| AC-807 | 20 simultaneous waitlist requests on full event (`capacity: 10`, `maxWaitlist: 2`) | Exactly 2 return `201 WAITLISTED`, 18 return `409 WAITLIST_FULL`, `waitlistedCount == 2` |
| AC-808 | Draft/past/deadline/duplicate/organizer/anonymous rules enforced | Draft `404`, past `409 EVENT_IN_PAST`, closed `409 REGISTRATION_CLOSED`, duplicate `409 ALREADY_REGISTERED`, organizer `403`, anon `401` |

## 6. Software Test Specification (STS)
| TEST | AC | Level | Precondition / input | Action | Expected result |
|---|---|---|---|---|---|
| TEST-801 | AC-801 | Unit | `computeWaitlistCapacity(capacity)` & `decideWaitlist(...)` | Test capacities `0,1,4,5,9,10,14,25` & rule precedence | `0,0,0,1,1,2,2,5` and exact `PAST > CLOSED > DUPLICATE > NOT_FULL > WAITLIST_FULL > OK` |
| TEST-802 | AC-802 | API/DB | Published full event with `capacity: 4` | `POST /api/events/:id/waitlist` | `409 WAITLIST_FULL` |
| TEST-803 | AC-803, 804 | API/DB | Published full event with `capacity: 5` | P2 joins waitlist; P3 joins waitlist | `201 WAITLISTED`; then `409 WAITLIST_FULL` |
| TEST-804 | AC-805 | API/DB | Published event with `capacity: 5`, 2 confirmed | P3 calls waitlist | `409 EVENT_NOT_FULL` |
| TEST-805 | AC-806 | API/DB | Full event (`capacity: 10`), P1 confirmed, P2 & P3 waitlisted (`P2` earlier) | P1 cancels (`F-07`) | P1 `CANCELLED`, P2 promoted to `CONFIRMED`, P3 stays `WAITLISTED`, `promotedRegistrationId == P2.regId` |
| TEST-806 | AC-807 | API/DB (real Postgres) | Full event (`capacity: 10`, 0 waitlisted), 20 distinct participants | `Promise.all` of 20 waitlist requests | Exactly 2 `201`, 18 `409 WAITLIST_FULL`, `waitlistedCount === 2` |
| TEST-807 | AC-808 | API | Draft, past, closed deadline, duplicate cancelled/active, organizer, anon | `POST /api/events/:id/waitlist` | `404`, `409 EVENT_IN_PAST`, `409 REGISTRATION_CLOSED`, `409 ALREADY_REGISTERED`, `403`, `401` |

## 7. Definition of Done
Contracts authored before code (`v1.0`), automated RED -> GREEN evidence saved in `docs/evidence/F-08-red.txt` & `F-08-green.txt`, 20-request concurrency test green on PostgreSQL, PR reviewed by teammate (`@hoshiiiix`) and merged into `staging`.

## Revision history
| Version | Date | Author | Justification |
|---|---|---|---|
| 1.0 | 2026-12-10 | B | Initial Sprint 2 contract written before implementation |
