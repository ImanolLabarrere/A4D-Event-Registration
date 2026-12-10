# F-10 Registration deadline — v1.0
Requirements: FR-10, BR-05, D-08, D-15, NFR-01, NFR-07, R-01 | Depends on: F-02, F-04 | Owner: B | Reviewer: A

## 1. Behavior and workflow
An organizer may set an optional `registrationDeadline` when creating an event (`F-02`) or when editing an event (`F-09`), and may also clear it by passing `null` in `PATCH /api/events/:id`. When set, `registrationDeadline` must not be later than `startsAt`. Once `now > registrationDeadline`, participant registration (`F-04`) and waitlist requests (`F-08`) are rejected with `409 REGISTRATION_CLOSED`, even if `startsAt` is still in the future.

## 2. Business rules, validation, failures
1. **Creation (`POST /api/events`) & Edit (`PATCH /api/events/:id`):**
   - Optional field `registrationDeadline?: string | null` (ISO-8601 date-time with offset).
   - If non-null, invariant: `registrationDeadline.getTime() <= startsAt.getTime()` (else `400 VALIDATION_ERROR`). Notice: when `PATCH /api/events/:id` updates only `startsAt` or only `registrationDeadline`, the check evaluates against the resulting `(startsAt, registrationDeadline)` pair!
2. **Registration & Waitlist checks (`F-04` and `F-08`):**
   - Precedence: `NOT_FOUND (404)` -> `EVENT_IN_PAST (409)` -> `REGISTRATION_CLOSED (409)` (`registrationDeadline != null && now > registrationDeadline`) -> `ALREADY_REGISTERED (409)` -> capacity/waitlist checks (`201` or `409 EVENT_FULL` / `WAITLIST_FULL`).
   - Exact boundary: if `now.getTime() === registrationDeadline.getTime()`, registration is still allowed; if `now.getTime() > registrationDeadline.getTime()`, registration is rejected (`REGISTRATION_CLOSED`).
3. **Read visibility (`F-02`, `F-03`, `F-09`):**
   - `GET /api/events`, `GET /api/events/mine`, `GET /api/events/:id`, `POST /api/events`, `PATCH /api/events/:id`, `POST /api/events/:id/publish` all include `"registrationDeadline": string | null`.

## 3. Permissions
Same as `F-02` / `F-09` (only owning organizer can create/edit/clear `registrationDeadline`); same as `F-04` / `F-08` (participants subject to deadline rejection).

## 4. Layer impact (UI / API / Data)
- **UI:** Event creation & edit forms add optional date-time field `registrationDeadline`; Event detail page displays deadline and disables/shows "Registration closed" message on `409 REGISTRATION_CLOSED`.
- **API:** `registrationDeadline` optional on `POST /api/events` & `PATCH /api/events/:id`; returned on event responses; `409 REGISTRATION_CLOSED` on `POST /api/events/:id/registrations` and `POST /api/events/:id/waitlist`.
- **Data:** Nullable column `Event.registrationDeadline` (`DateTime?`) added in Sprint 2 Prisma migration.

## 5. Acceptance criteria
| AC | Criterion | Observable outcome |
|---|---|---|
| AC-1001 | Organizer creates event with valid `registrationDeadline <= startsAt` | `201 Created` with persisted `registrationDeadline` |
| AC-1002 | Organizer creates or edits event with `registrationDeadline > startsAt` | `400 VALIDATION_ERROR`, nothing saved |
| AC-1003 | Participant registers **before** or **at** `registrationDeadline` | `201 CONFIRMED` |
| AC-1004 | Participant registers or joins waitlist **after** `registrationDeadline` (event still in future) | `409 REGISTRATION_CLOSED`, nothing stored |
| AC-1005 | Organizer extends or clears (`null`) deadline via `PATCH /api/events/:id`, then participant registers | `200 OK` on patch, then `201 CONFIRMED` on registration |
| AC-1006 | Event without deadline (`registrationDeadline: null`) | Registrations behave normally (`201` while `now < startsAt`) |
| AC-1007 | Deadline does not block organizer from viewing registrations or editing event | `200 OK` for organizer actions |

## 6. Software Test Specification (STS)
| TEST | AC | Level | Precondition / input | Action | Expected result |
|---|---|---|---|---|---|
| TEST-1001 | AC-1002, 1003, 1004 | Unit | `isDeadlineValid(startsAt, deadline)` & `decideRegistration(...)` | Test `deadline > startsAt`, `now <= deadline`, `now > deadline` | `false`; `"OK"`; `"CLOSED"` |
| TEST-1002 | AC-1001, 1002 | API/DB | Organizer logged in | `POST /api/events` with valid vs `> startsAt` deadline | `201` (persisted); `400 VALIDATION_ERROR` |
| TEST-1003 | AC-1003 | API/DB | Published future event with future deadline | Participant `POST /api/events/:id/registrations` | `201 CONFIRMED` |
| TEST-1004 | AC-1004 | API/DB | Published future event with expired deadline (`now - 1h`) | Participant calls `/registrations` and `/waitlist` | `409 REGISTRATION_CLOSED` on both |
| TEST-1005 | AC-1005 | API/DB | Event with expired deadline | Organizer `PATCH` clears `registrationDeadline: null`, participant registers | `200 OK`, then `201 CONFIRMED` |
| TEST-1006 | AC-1006, 1007 | API/DB | Event with expired deadline | Organizer `GET /api/events/:id/registrations` & `PATCH /api/events/:id` | Both `200 OK` |

## 7. Definition of Done
Contract written before implementation (`v1.0`), automated RED -> GREEN evidence saved in `docs/evidence/F-10-red.txt` & `F-10-green.txt`, PR reviewed by teammate (`@hoshiiiix`) and merged into `staging`.

## Revision history
| Version | Date | Author | Justification |
|---|---|---|---|
| 1.0 | 2026-12-10 | B | Initial Sprint 2 contract written before implementation |
