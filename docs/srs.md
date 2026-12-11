# SRS — Event Registration and Attendance System (v3.0)

## 1. Context and problem
A university department runs workshops and talks with limited seating. Registrations are currently handled through messages or spreadsheets, which leads to duplicate sign-ups, overbooking, and no reliable view for organizers. The product lets organizers publish events with a limited capacity and lets participants register for them, with strict capacity control. Sprint 2 adds cancellation, a waiting list with FIFO promotion, event editing, and registration deadlines. Sprint 3 adds attendance check-in and attendance reporting.

## 2. Actors
| Actor | Responsibilities |
|---|---|
| Organizer | Creates, edits, sets deadlines on, and publishes their own events; views registrations; performs participant check-in and views attendance reports for their own events |
| Participant | Browses published events, registers or joins waiting list when full, cancels own registration, views own registrations |

## 3. Scope and exclusions
Included: authentication, events, event editing, registration deadlines, registrations, cancellation, waiting list, check-in, attendance reports.
Excluded: payments, emails and notifications, self-registration of accounts, password recovery, multiple roles per account, recurring events.

## 4. Functional requirements
| ID | Requirement | Sprint |
|---|---|---|
| FR-01 | A user logs in, logs out, and retrieves their current identity | 1 |
| FR-02 | An organizer creates an event (title, date, capacity, optional deadline) as a draft | 1 (extended 2) |
| FR-03 | An organizer publishes their own event | 1 |
| FR-04 | A participant lists published events | 1 |
| FR-05 | A participant registers for a published event | 1 |
| FR-06 | A participant views their own registrations; an organizer views the registrations of their own event | 1 |
| FR-07 | A participant cancels their registration | 2 |
| FR-08 | A participant is placed on a waiting list when the event is full, then promoted in order of arrival | 2 |
| FR-09 | An organizer edits their event (title, date, capacity, deadline) | 2 |
| FR-10 | A registration deadline can be set per event | 2 |
| FR-11 | An organizer records participant check-in | 3 |
| FR-12 | An organizer views an attendance report | 3 |

## 5. Business rules
| ID | Rule | Sprint |
|---|---|---|
| BR-01 | Capacity is a strictly positive integer | 1 |
| BR-02 | An event can only be published if its date is in the future | 1 |
| BR-03 | A participant has at most one registration per event, permanently: no re-registration after cancellation | 1 |
| BR-04 | The number of confirmed registrations never exceeds the capacity, even with simultaneous requests | 1 |
| BR-05 | Registration for a past event is not allowed | 1 |
| BR-06 | An unpublished event is invisible to participants | 1 |
| BR-07 | An organizer can only manage their own events | 1 |
| BR-08 | The waiting list is limited to floor(20% of capacity); an event with fewer than 5 places has no waiting list | 2 |
| BR-09 | A participant can only see and cancel their own registrations | 1 (extended 2) |

## 6. Non-functional requirements
| ID | Requirement and measurable target | Verification method | Established / verified |
|---|---|---|---|
| NFR-01 | Any request to a protected endpoint without a valid session returns 401 and a body that contains no private data (no draft, no registration, no user data) | API test calling all 15 protected endpoints without a cookie/token | Sprint 1 / Sprint 1, re-run in Sprint 2 & Sprint 3 (`REG-S3-01`) |
| NFR-02 | Passwords are stored only as argon2id hashes; no plaintext password exists in the database | Integration test: the stored hash starts with `$argon2id$` and differs from the password | Sprint 1 / Sprint 1 |
| NFR-03 | With 20 simultaneous registration requests from 20 distinct participants for the last remaining place, exactly 1 request succeeds (201), 19 receive 409 EVENT_FULL, and confirmed registrations equal the capacity | Integration test on the real PostgreSQL database with `Promise.all` (no mock) | Sprint 1 / Sprint 1 & Sprint 2 |
| NFR-04 | Data survives a restart: the number of events and registrations after restarting the API and the database container equals the number before | Documented manual procedure with before/after counts (Sprint 1); repeated on Cloud Run (Lab 5, Deliverable 2, Final Release) | Sprint 1, Lab 5, Sprint 2, Sprint 3 |
| NFR-05 | No secret is stored in Git: `.env` is not tracked, `.env.example` contains placeholders only | Release check: `git ls-files` lists no `.env`; manual review of `.env.example` | Sprint 1 / Sprint 1, re-verified Sprint 2 & Sprint 3 |
| NFR-06 | A session expires after 8 hours; an expired or logged-out session cookie/token is rejected with 401 | Integration test: set `expiresAt` in the past, then call `/api/auth/me`; call `/api/auth/me` with a logged-out session | Sprint 1 / Sprint 1 |
| NFR-07 | Error responses never contain a stack trace, SQL text or password hash | API test: provoke validation, pool/DB 503, and server errors and inspect the response bodies | Sprint 1 / Sprint 2 & Sprint 3 (`REG-S3-02`, `REG-S3-03`) |

## 7. Assumptions, decisions, questions

### Sprint 1 Decisions (preserved)
| ID | Decision | Rationale |
|---|---|---|
| D-01 | No re-registration after cancellation | UNIQUE(event, user) constraint across all statuses |
| D-02 | Waiting list = 20% of places, rounded down, in Sprint 2 | Promotion requires cancellation (Sprint 2) |
| D-03 | Registration is rejected if the event is in the past | Business consistency |
| D-04 | An organizer manages only their own events | Default option of the brief |
| D-05 | A draft event is invisible to participants (404) | Avoids information leakage |
| D-06 | Server-side sessions, httpOnly cookie (plus Bearer token for smoke/API tests), 8 h expiry | Logout truly revokes the session |
| D-07 | Full event in Sprint 1 (`POST /api/events/:id/registrations`): 409 EVENT_FULL response | Preserves Sprint 1 contract; Sprint 2 adds dedicated waitlist endpoint (`F-08`) |
| D-08 | Error convention: 401 when not authenticated, 403 when role disallowed, 404 when resource does not exist or is not owned by caller, 409 for state conflicts, 400 for invalid input | Consistent non-leaking behavior |
| D-09 | A failed login always returns the same message and 401, whether email or password is wrong | Prevents account enumeration |
| D-10 | Only the PARTICIPANT role can register or join waitlist; organizers receive 403 | Matches permission matrix |
| D-11 | The event list requires authentication; anonymous users cannot list events | Matches NFR-01 |

### Sprint 2 & Sprint 3 Decisions & Resolved Questions
| ID | Item | Resolution / Decision | Rationale |
|---|---|---|---|
| Q-01 | Reducing event capacity below `confirmedCount` | **RESOLVED (Sprint 2):** Reject with `409 CAPACITY_BELOW_CONFIRMED` | Never evict already-confirmed participants; preserves `BR-04` invariant (`confirmedCount <= capacity`) |
| D-12 | Cancelling a past event | Reject cancellation when `event.startsAt <= now` with `409 EVENT_IN_PAST` | Attendance cannot be retroactively cancelled after event start |
| D-13 | Waitlist interaction & FIFO promotion | Dedicated `POST /api/events/:id/waitlist` joins waiting list when full (`confirmedCount >= capacity` and `waitlistedCount < floor(0.2 * capacity)`). Cancelling a `CONFIRMED` registration atomically promotes the oldest `WAITLISTED` registration (`createdAt` asc, `id` asc) inside the same `SELECT ... FOR UPDATE` transaction | Keeps Sprint 1 `POST /api/events/:id/registrations` (`D-07` / `NFR-03`) unchanged while enforcing strict `BR-08` capacity & concurrency safety |
| D-14 | Capacity reduction when waitlist exceeds new 20% cap | Existing `WAITLISTED` entries are preserved; new waitlist additions are blocked until `waitlistedCount < floor(0.2 * capacity)` | Avoids silently dropping waitlisted participants when organizer lowers capacity |
| D-15 | Registration deadline (`FR-10`) | Optional `registrationDeadline` (`<= startsAt`); registrations and waitlist requests after `registrationDeadline` return `409 REGISTRATION_CLOSED`. Does not block organizer edits or check-ins | Allows events without a separate cutoff while enforcing cutoff when set |
| D-16 | Check-in eligibility (`FR-11`) | Organizer of an event may check in a `CONFIRMED` registration (`409 NOT_CONFIRMED` for `WAITLISTED`/`CANCELLED`; `409 ALREADY_CHECKED_IN` on repeat; `409 EVENT_NOT_PUBLISHED` for drafts) | Ensures attendance only counts confirmed participants on published events |
| D-17 | Interactive Web Portal (`DEF-01`) | Browser web frontend served at `GET /` (`src/server/ui.ts`) consuming the authenticated API via `httpOnly` cookie session, preserving `"A4D Event Registration API"` markup for health/smoke probes | Resolves `DEF-01` cleanly inside the modular monolith without modifying existing REST API contracts |
| D-18 | Database pool/connection fault handling (`DEF-02`) | Transient Prisma connection/pool errors (`P2024`, `P1001`, `P1002`, `P1008`, `P1017`, `P2028`, `PrismaClientInitializationError`) return `503 SERVICE_UNAVAILABLE` and malformed JSON returns `400 INVALID_JSON`; generic `500 INTERNAL_ERROR` strips internal messages | Resolves `DEF-02` and guarantees `NFR-07` zero-leak behavior under pool exhaustion |

### Additional assumptions (preserved from v1.0)
| ID | Assumption |
|---|---|
| A-01 | All dates are stored in UTC and displayed in the user's local time |
| A-02 | An event has exactly one organizer; co-organizers are out of scope |
| A-03 | Accounts are created by the seed only; there is no self-registration |
| A-04 | Event title is 1 to 120 characters; capacity is an integer from 1 to 10000 |
| A-05 | The email is the login identifier and is compared in lower case |
| A-06 | A published event cannot be unpublished |
| A-07 | All demo data is synthetic |

## Revision history
| Version | Date | Author | Justification |
|---|---|---|---|
| 1.0 | 2026-11-06 | A & B | Sprint 1 baseline SRS |
| 2.0 | 2026-12-10 | B | Resolved `Q-01` and added Sprint 2/3 decisions `D-12`–`D-16` prior to Sprint 2 implementation |
| 3.0 | 2026-12-11 | B | Final Sprint 3 SRS: added `D-17` (`DEF-01` Web UI), `D-18` (`DEF-02` 503 handling), and Sprint 3 `NFR-01`–`NFR-07` verification updates |
