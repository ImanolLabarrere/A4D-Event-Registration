# F-07 Cancel a registration — v1.0
Requirements: FR-07, BR-03, BR-09, D-01, D-08, D-12, NFR-01, NFR-07, R-01 | Depends on: F-04 | Owner: B | Reviewer: A

## 1. Behavior and workflow
An authenticated participant cancels one of their own registrations (`CONFIRMED` or `WAITLISTED`). The cancellation runs inside a database transaction locking the parent event row (`SELECT ... FOR UPDATE`). The registration row is updated to status `CANCELLED` (not deleted) so the `UNIQUE(eventId, userId)` database constraint continues to prevent re-registration (`BR-03` / `D-01`). If the cancelled registration was `CONFIRMED`, the transaction atomically triggers `F-08` FIFO promotion for the earliest `WAITLISTED` registration on the same event.

## 2. Business rules, validation, failures
Checks run in this order inside the transaction:
1. Validate `:id` as UUID; look up `Registration` with parent `Event`. If malformed UUID, not found, or `reg.userId !== caller.id`: return `404 NOT_FOUND` (`BR-09`, `D-08` — indistinguishable from non-existent).
2. Lock parent event row (`SELECT ... FOR UPDATE`).
3. If `reg.status === "CANCELLED"`: return `409 ALREADY_CANCELLED`.
4. If `event.startsAt <= now`: return `409 EVENT_IN_PAST` (`D-12`).
5. Update `reg.status` to `"CANCELLED"`. If prior status was `"CONFIRMED"`, promote earliest `WAITLISTED` registration (`orderBy: [{ createdAt: "asc" }, { id: "asc" }]`) to `"CONFIRMED"` (implemented in `F-08`).
6. No client-supplied user ID or status field is trusted (`R-01`). Error body follows `D-08` with zero stack traces or SQL (`NFR-07`).

## 3. Permissions
| Caller | `POST /api/registrations/:id/cancel` |
|---|---|
| Anonymous | `401 UNAUTHENTICATED` |
| Organizer | `403 FORBIDDEN` |
| Participant, owner | `200 OK` (or `409` on state conflict) |
| Participant, non-owner or unknown/malformed id | `404 NOT_FOUND` |

## 4. Layer impact (UI / API / Data)
- **UI:** "My registrations" view calls `POST /api/registrations/:id/cancel` on active (`CONFIRMED` / `WAITLISTED`) entries, disables button during request, updates row badge to `CANCELLED`, and displays `409` conflict message if past/already cancelled.
- **API:** `POST /api/registrations/:id/cancel` (no request body):
  - `200 OK`: `{ "id", "eventId", "status": "CANCELLED", "createdAt", "promotedRegistrationId": string | null }`
  - `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `409 ALREADY_CANCELLED`, `409 EVENT_IN_PAST`.
- **Data:** Uses `RegStatus.CANCELLED` added in the Sprint 2 Prisma migration. Row is retained (`UNIQUE(eventId, userId)` stays active for `BR-03`).

## 5. Acceptance criteria
| AC | Criterion | Observable outcome |
|---|---|---|
| AC-701 | Participant cancels own `CONFIRMED` registration for a future event | `200 OK`, status becomes `CANCELLED`; `confirmedCount` drops by 1 (unless immediately filled by `F-08` promotion) |
| AC-702 | Participant cancels own `WAITLISTED` registration | `200 OK`, status becomes `CANCELLED`; `waitlistedCount` drops by 1 |
| AC-703 | Participant cancels an already `CANCELLED` registration | `409 ALREADY_CANCELLED`, no change |
| AC-704 | Participant tries to cancel after event start time (`startsAt <= now`) | `409 EVENT_IN_PAST`, status unchanged |
| AC-705 | Participant attempts to re-register after cancellation (`BR-03`) | `409 ALREADY_REGISTERED`; still one row (`CANCELLED`) |
| AC-706 | Participant tries to cancel another participant's registration or unknown/malformed ID | `404 NOT_FOUND` (identical body), other user's registration unchanged |
| AC-707 | Organizer or anonymous caller calls cancel | `403 FORBIDDEN` (organizer) / `401 UNAUTHENTICATED` (anonymous) |
| AC-708 | Response privacy check (`NFR-07`) | Zero `email`, `passwordHash`, `userId`, SQL, or stack trace in response |

## 6. Software Test Specification (STS)
| TEST | AC | Level | Precondition / input | Action | Expected result |
|---|---|---|---|---|---|
| TEST-701 | AC-701, 703, 704 | Unit | `decideCancel({ status, startsAt, now })` | Call with `CONFIRMED` future, `WAITLISTED` future, `CANCELLED`, past `startsAt` | `"OK"`, `"OK"`, `"ALREADY_CANCELLED"`, `"PAST"` |
| TEST-702 | AC-701 | API/DB | Participant owns `CONFIRMED` reg on future event (no waitlist) | `POST /api/registrations/:id/cancel` | `200`, `status: "CANCELLED"`, `promotedRegistrationId: null`, DB row `CANCELLED` |
| TEST-703 | AC-702 | API/DB | Participant owns `WAITLISTED` reg | `POST /api/registrations/:id/cancel` | `200`, `status: "CANCELLED"`, `promotedRegistrationId: null` |
| TEST-704 | AC-703 | API/DB | Registration already `CANCELLED` | `POST /api/registrations/:id/cancel` | `409 ALREADY_CANCELLED` |
| TEST-705 | AC-704 | API/DB | Event `startsAt` in the past | `POST /api/registrations/:id/cancel` | `409 EVENT_IN_PAST`, row stays `CONFIRMED` |
| TEST-706 | AC-705 | API/DB | Cancelled registration | `POST /api/events/:id/registrations` by same participant | `409 ALREADY_REGISTERED` (`BR-03` / `D-01`) |
| TEST-707 | AC-706, 708 | API/DB | Registration owned by P2; unknown UUID; `"bad-id"` | P1 cancels each | Identical `404 NOT_FOUND`, zero leak, P2 row untouched |
| TEST-708 | AC-707 | API | Anonymous; Organizer | `POST /api/registrations/:id/cancel` | `401`; `403` |

## 7. Definition of Done
Contracts authored prior to implementation (`v1.0`), automated unit + DB integration tests seen failing (`docs/evidence/F-07-red.txt`) before implementation and passing (`docs/evidence/F-07-green.txt`) after, full regression green, PR reviewed by teammate (`@hoshiiiix`) and merged into `staging`.

## Revision history
| Version | Date | Author | Justification |
|---|---|---|---|
| 1.0 | 2026-12-10 | B | Initial Sprint 2 contract written before implementation |
