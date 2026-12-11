# CPE 334 — Project Deliverable 2
## Sprint 2 Completion and Sprint 3 Working Progress

**Semester:** 1/2026 | **Due Date:** 29 November 2026 (Submitted: 10 December 2026) | **Weight:** 70 points (7% of course grade)

---

### Project & Submission Metadata

| Field | Value |
|---|---|
| **Team / Section** | Group A4D — Section 1 |
| **Student A** | Xavier Gobert — Student ID: `69540460003` (`xgobert@et.esiea.fr`, GitHub: `hoshiiiix`) |
| **Student B** | Imanol Labarrere — Student ID: `69540460013` (GitHub: `ImanolLabarrere`) |
| **Theme / Context** | Event Registration and Attendance (University Department Workshop & Event Registration System) |
| **Repository URL** | https://github.com/ImanolLabarrere/A4D-Event-Registration |
| **Submitted Candidate Commit (Code)** | `3ab2bd9` on `main` (PR #86 from `staging`) — Sprint 1 Baseline Tag: `v0.1.0-sprint1` (`e4270ee`) |
| **Deployed Cloud Run URL** | https://s1ef60410-4d7hbszvwq-as.a.run.app |
| **Deployed Cloud Run Service / Revision** | Service `s1ef60410` / Revision `s1ef60410-00004-xvk` (100% traffic) |
| **Artifact Registry Image Digest** | `sha256:651b35ba08665aac9696885a7f79595723416c0bfbbf74b94282247108ba88c6` |
| **Cloud Run Migration Execution** | `s1ef60410-migrate-jpv9v` (`20261210082209_sprint2_waitlist_cancel_deadline_checkin`) |
| **CI/CD Deploy Run** | GitHub Actions Run `#48543134178` (`test-and-docker` + `deploy` — **PASS**) |

---

### Contents & Page Navigation Table (70 Points Total)

| Rubric Part | Points | Contents & Engineering IDs Covered | PDF Pages |
|---|---:|---|---|
| **Part A** | **5** | Sprint 1 continuity (`v0.1.0-sprint1`, `F-01`..`F-06`), Change/Defect Register (`CHG-01`..`05`, `DEF-01`..`02`) | **p. 3–5** |
| **Part B** | **25** | Sprint 2 contracts (`DoD v2.0`, `F-07`..`F-10`, `AC-701..1007`, `TEST-701..1006`), completion table, TDD RED/GREEN, PRs `#69`–`#73`, demos | **p. 6–18** |
| **Part C** | **15** | Sprint 3 contracts (`F-11`, `F-12`), `F-11` TDD RED/GREEN & demo (`AC-1101..1107`), explicit remaining-work plan by 13 Dec | **p. 19–24** |
| **Part D** | **10** | Updated SRS (`v2.0`), Feature Inventory (`v2.0`), System-Level SDS (`v2.0`), Three-Sprint Plan (`v2.1`), Complete Traceability Matrix (`FR-01..12`, `BR-01..09`, `NFR-01..07`) & coverage gaps | **p. 25–41** |
| **Part E** | **15** | Integrated release candidate (`3ab2bd9`), automated test/regression/E2E outputs (150 Vitest + 4 E2E), 2 test excerpts, 2 Issue/PR chains, Cloud Run deploy & smoke checks, reproduction summary, 13 Dec finish plan | **p. 42–49** |
| **Total** | **70** | Complete self-contained Deliverable 2 package | **1–49** |

<div class="page-break"></div>

# Part A: Sprint 1 Continuity and Change Status
*(Rubric Part A — 5 points)*

# Deliverable 2 Part A — Sprint 1 Continuity & Change/Defect Register

**Sprint 1 Accepted Baseline:** Tag `v0.1.0-sprint1` (submission PDF commit `e4270ee`, tested Sprint 1 code `74832ac`; Cloud Run Lab 5 baseline `d07291a`, revision `s1ef60410-00003-wsn`).  
**Deliverable 2 Integrated Release Candidate:** Commit `3ab2bd9` on `main` (PR #86), deployed to `https://s1ef60410-4d7hbszvwq-as.a.run.app` as Cloud Run revision **`s1ef60410-00004-xvk`** (image digest `sha256:651b35ba08665aac9696885a7f79595723416c0bfbbf74b94282247108ba88c6`, migration job execution `s1ef60410-migrate-jpv9v`).

---

## 1. Sprint 1 Critical Domain Journey Continuity (`F-01` .. `F-06`)

All original Sprint 1 workflows, authentication rules (`argon2id`, 8h session expiry, `HttpOnly` cookie & Bearer token), backend role guards (`401`/`403`), and record ownership checks (`404` non-leaking) continue to pass unchanged after Lab 5–6 changes, the additive Sprint 2/3 Prisma migration, and `F-07`–`F-11` implementation:

| Sprint 1 Check | Verification on Candidate (`3ab2bd9`) | Result |
|---|---|---|
| `F-01` Auth (`TEST-101..114`) | `tests/unit/auth-unit.test.ts` (5), `tests/integration/auth.test.ts` (18), `tests/e2e/journey.spec.ts` (`E2E-01`, `E2E-03`) | **PASS** (23 Vitest + E2E) |
| `F-02` Create & Publish Event (`TEST-201..215`) | `tests/unit/event-rules.test.ts` (11), `tests/integration/events-manage.test.ts` (16), `tests/integration/event-constraints.test.ts` (1) | **PASS** (28 Vitest) |
| `F-03` Browse Published Events (`TEST-301..313`) | `tests/unit/browse-unit.test.ts` (5), `tests/integration/browse.test.ts` (12), `E2E-02` | **PASS** (17 Vitest + E2E) |
| `F-04` Register & Concurrency Lock (`TEST-401..413`) | `tests/unit/registration-rules.test.ts` (5), `tests/integration/register.test.ts` (12 incl. `TEST-411` 20 concurrent) | **PASS** (17 Vitest) |
| `F-05` My Registrations (`TEST-501..508`) | `tests/integration/my-registrations.test.ts` (8), `E2E-02` | **PASS** (8 Vitest + E2E) |
| `F-06` Organizer View (`TEST-601..608`) | `tests/integration/organizer-view.test.ts` (8), `E2E-02` | **PASS** (8 Vitest + E2E) |
| **Live Cloud Run Health, DB Readiness & `NFR-01`** | `GET /api/health`, `GET /api/ready`, `GET /`, `GET /api/categories`, `deploy/smoke_test.py`, `GET /api/events` (`401`) on `s1ef60410-00004-xvk` | **PASS** (`{"status":"ready","db":"connected"}`) |

---

## 2. Change, Maintenance & Defect Register (Lab 5 – Deliverable 2)

| ID | Source | Affected Req / Feature | Accepted Decision | Status | Fix / Change Release | Re-test Outcome |
|---|---|---|---|---|---|---|
| **CHG-01** | Lab 5 Deployment & Cloud Run Readiness (PR #34–#44) | `R-03`, `F-01`, Cloud Ops | Added `/api/health`, `/api/ready`, `/api/categories`, `/` HTML probe, multi-stage `Dockerfile`, WIF auto-deploy (`deploy.yml`), and Bearer token support alongside `sid` cookie (`D-06`) for smoke/UAT clients | **Resolved** | `d07291a` (Lab 5 / PR #47) | **PASS** — `health.test.ts` (4/4), Lab 5 `C-01`..`C-06`, and `deploy/smoke_test.py` on `s1ef60410-00004-xvk` |
| **CHG-02** | Lab 6 UAT Preparation & Environment Handoff (Issues #48–#55) | `NFR-05`, `R-03`, `F-01`..`F-06` | Documented synthetic UAT accounts (`organizer1..2@example.test`, `participant1..3@example.test`), kept `SEED_PASSWORD` exclusively in GCP Secret Manager (`s1ef60410-admin-password`), and published `uat-plan.md` (`UAT-01..06`) | **Resolved** | `601e31f` (PR #56, #57, #58) | **PASS** — Zero secrets in Git (`nfr-05-no-env-committed.txt`); live Cloud Run readiness verified |
| **CHG-03** | SRS `Q-01` Resolution (Issue #59 / PR #69) | `FR-09`, `BR-04`, `F-09` | **Approved Baseline Revision:** Reducing `Event.capacity` below `confirmedCount` is rejected with `409 CAPACITY_BELOW_CONFIRMED` rather than evicting confirmed participants | **Resolved** | `49bbfaf` (PR #71) & `3ab2bd9` (PR #86) | **PASS** — `TEST-901`, `TEST-903`, `REG-03` |
| **CHG-04** | Sprint 2 Contracts `D-12`, `D-13`, `D-14`, `D-15` (Issue #59 / PR #69–#73) | `FR-07`, `FR-08`, `FR-10`, `BR-03`, `BR-08` | **Approved Baseline Revision:** (1) `D-12`: past-event cancellation rejected with `409 EVENT_IN_PAST`; (2) `D-13`: dedicated `POST /api/events/:id/waitlist` preserves Sprint 1 `409 EVENT_FULL` on `/registrations` while adding FIFO promotion inside `SELECT ... FOR UPDATE`; (3) `D-14`: capacity shrink keeps existing waitlisted rows; (4) `D-15`: optional `registrationDeadline` blocks registrations/waitlist (`409 REGISTRATION_CLOSED`) without blocking organizer actions | **Resolved** | `99d2bb7` (PR #70–#73) & `3ab2bd9` (PR #86) | **PASS** — `TEST-701..1006`, `REG-03`, `E2E-04` |
| **CHG-05** | Sprint 3 Check-in Design `D-16` (Issue #59, #64 / PR #84) | `FR-11`, `BR-07`, `F-11` | **Approved Baseline Revision:** `POST /api/events/:id/registrations/:regId/check-in` allowed only for owning organizer on `PUBLISHED` event and `CONFIRMED` registration (`409 EVENT_NOT_PUBLISHED`, `409 NOT_CONFIRMED`, `409 ALREADY_CHECKED_IN`) | **Resolved** | `8e066f3` (PR #84) & `3ab2bd9` (PR #86) | **PASS** — `TEST-1101..1107`, `REG-03`, `E2E-04` |
| **DEF-01** | Deliverable 1 Known Limitation (Section 9) | UI layer (`F-01`..`F-12`) | Backend REST API + HTML landing page are complete and verified via automated Vitest + Playwright E2E API journeys; interactive React/Vite SPA frontend screens remain deferred | **Remaining** (documented scope) | Scheduled for Sprint 3 hardening if required before final submission | **Open** — API & E2E coverage 100% for `F-01`..`F-11` (Owner: Both, Target: 2026-12-13) |
| **DEF-02** | Sprint 1 PR #20 Code Review Observation (`@ImanolLabarrere`) | `F-04`, `R-04` | Prisma transaction pool timeout (`P2024`) currently falls through to generic `500 INTERNAL_ERROR` instead of `503 SERVICE_UNAVAILABLE` | **Remaining** (low-priority debt) | Scheduled for Sprint 3 hardening | **Open** — 20-request concurrency tests (`TEST-411`, `TEST-806`) pass within 10s timeout (Owner: Xavier Gobert, Target: 2026-12-12) |

### Live Continuity Verification Capture (Part A Evidence — Candidate `3ab2bd9`)
*Figure A.1 (p. 5):* Live Cloud Run `s1ef60410-00004-xvk` public/readiness/NFR-01 checks and Sprint 1 continuity journey (`F-01`..`F-06`) executed against candidate `3ab2bd9`.
![Figure A.1: Sprint 1 Continuity & Live Cloud Run Verification](./evidence/screenshots/D2-demo-continuity.png)

<div class="page-break"></div>

# Part B: Sprint 2 Contracts and Working Increment
*(Rubric Part B — 25 points)*

## B.1 Sprint 2 Engineering Contracts & Definition of Done (Authored Prior to Code in PR #69)

All Sprint 2 contracts (`v1.0`) and `DoD v2.0` were authored and reviewed on branch `spec/sprint2-and-sprint3-contracts` (PR #69, merged `37df938` on `2026-12-10T11:14:00Z`) **before** any implementation commit.

### B.1.1 Product Definition of Done — Sprint 2 (v2.0)
# Product Definition of Done — Sprint 2 (v2.0)

A Sprint 2 feature is done only when all points below are met and supported by verifiable evidence:
1. Complete contract (FR/BR/NFR, SDS, UI/API/data, validation/permissions, AC, STS, DoD) was authored and versioned BEFORE implementation.
2. Required behavior is implemented as specified across API and PostgreSQL database constraints/transactions.
3. Every planned test of the STS is implemented and executed; negative, boundary, concurrency (`SELECT ... FOR UPDATE`), and role/ownership cases are included.
4. Meaningful TDD evidence (intended-behavior test failing **RED** before implementation, then passing **GREEN** after) is saved in `docs/evidence/`.
5. Authorization (`requireAuth`, `requireRole`, ownership checks) is enforced server-side; zero client-selected user ID or role is trusted (`R-01`).
6. Error responses follow `D-08` (`{ error: { code, message } }`) and contain zero stack traces, SQL, or password hashes (`NFR-07`).
7. Sprint 1 tests (`TEST-101..610`) and CI checks continue to pass without weakening or disabling existing tests.
8. Changes are implemented on feature branches from `staging`, reviewed by the teammate in Pull Requests, merged into `staging`, and deployed as an integrated release candidate on `main` / Cloud Run.
9. Traceability (`docs/traceability.md`), SRS, SDS, and `.env.example` are current, with zero secrets committed.

---

### B.1.2 Engineering Contract F-07: Cancel a Registration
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

---

### B.1.3 Engineering Contract F-08: Waiting List and Auto-Promotion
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

---

### B.1.4 Engineering Contract F-09: Edit an Event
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

---

### B.1.5 Engineering Contract F-10: Registration Deadline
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

---

## B.2 Sprint 2 Feature Completion Table

| Feature | Linked AC | Implementation Files & PR | Executed Verification | Result | Accepted Release |
|---|---|---|---|---|---|
| **F-07** Cancel registration | `AC-701`..`AC-708` | `src/server/registrations/rules.ts` (`decideCancel`), `src/server/registrations/my.ts` (`POST /api/registrations/:id/cancel`) — **PR #72** (`b7f2f30`, merged `ef5d780`) | `tests/unit/cancel-unit.test.ts` (`TEST-701`), `tests/integration/cancel.test.ts` (`TEST-702..708`), `E2E-04` | **PASS** (10 Vitest + E2E) | `staging` (`99d2bb7`), `main` (`3ab2bd9`) |
| **F-08** 20% Waiting list & FIFO promotion | `AC-801`..`AC-808` | `src/server/registrations/rules.ts` (`computeWaitlistCapacity`, `decideWaitlist`), `src/server/registrations/router.ts` (`POST /:id/waitlist`), `my.ts` (FIFO inside `SELECT ... FOR UPDATE`), `events/router.ts` — **PR #73** (`3a9c5ae`, merged `99d2bb7`) | `tests/unit/waitlist-unit.test.ts` (`TEST-801`), `tests/integration/waitlist.test.ts` (`TEST-802..807` incl. 20-client concurrency), `REG-03` | **PASS** (8 Vitest + regression) | `staging` (`99d2bb7`), `main` (`3ab2bd9`) |
| **F-09** Edit event (`Q-01`) | `AC-901`..`AC-908` | `src/server/events/rules.ts` (`updateEventSchema`, `canReduceCapacity`), `src/server/events/manage.ts` (`PATCH /:id`) — **PR #71** (`d96144c`, merged `49bbfaf`) | `tests/unit/event-edit-deadline-unit.test.ts` (`TEST-901`), `tests/integration/events-edit-deadline.test.ts` (`TEST-902..906`), `E2E-04` | **PASS** (Vitest + E2E) | `staging` (`49bbfaf`), `main` (`3ab2bd9`) |
| **F-10** Registration deadline | `AC-1001`..`AC-1007` | `src/server/events/rules.ts` (`isDeadlineValid`), `src/server/events/manage.ts`, `src/server/registrations/rules.ts` & `router.ts` (`409 REGISTRATION_CLOSED`) — **PR #71** (`d96144c`, merged `49bbfaf`) | `tests/unit/event-edit-deadline-unit.test.ts` (`TEST-1001`), `tests/integration/events-edit-deadline.test.ts` (`TEST-1002..1006`), `REG-03`, `E2E-04` | **PASS** (Vitest + E2E) | `staging` (`49bbfaf`), `main` (`3ab2bd9`) |
| **Schema Migration** | `R-02` | `src/server/db/schema.prisma`, `20261210082209_sprint2_waitlist_cancel_deadline_checkin/migration.sql` — **PR #70** (`b042a67`, merged `55a5bed`) | Local Docker PostgreSQL, CI `test-and-docker`, Cloud SQL job `s1ef60410-migrate-jpv9v` | **PASS** | `staging` (`55a5bed`), `main` (`3ab2bd9`) |

---

## B.3 Sprint 2 Program Demonstrations & TDD Evidence

### Demo B.1 — Sprint 2 Cancellation & 20% Waiting List FIFO Auto-Promotion (`F-07` + `F-08`)
- **Feature / AC IDs:** `F-07` (`AC-701`, `AC-705`), `F-08` (`AC-803`, `AC-806`), `BR-03`, `BR-08`
- **Roles:** `ORG-1` (`organizer1@example.test`), `PART-1`, `PART-2`, `PART-3`
- **Starting Conditions:** Published event with `capacity: 5` (max waitlist `floor(5 * 0.2) = 1`) and 5 `CONFIRMED` registrations (full capacity).
- **Brief Steps & Expected vs. Actual Results:**
  1. `PART-3` calls `POST /api/events/:id/registrations` -> Expected `409 EVENT_FULL`; Actual: **`409 EVENT_FULL`**.
  2. `PART-3` calls `POST /api/events/:id/waitlist` -> Expected `201 WAITLISTED`; Actual: **`201 Created`** (`status: "WAITLISTED"`).
  3. `GET /api/events/:id` -> Actual: `confirmedCount: 5, waitlistedCount: 1, waitlistCapacity: 1, remainingWaitlistPlaces: 0`.
  4. `PART-1` cancels confirmed registration via `POST /api/registrations/:regId/cancel` -> Expected `200 CANCELLED` and atomic FIFO promotion of `PART-3`; Actual: **`200 OK`**, `promotedRegistrationId` equals `PART-3`'s registration ID.
  5. `PART-3` retrieves `GET /api/registrations/:wlId` -> Actual: **`200 OK`** with **`status: "CONFIRMED"`** persisted in PostgreSQL.
  6. `PART-1` attempts re-registration (`BR-03` / `D-01`) -> Expected `409 ALREADY_REGISTERED`; Actual: **`409 ALREADY_REGISTERED`**.
- **Tested Version:** Release Candidate commit `3ab2bd9`.

![Figure B.1: Sprint 2 Waitlist, Cancel & FIFO Promotion Demo](./evidence/screenshots/D2-demo-sprint2-waitlist.png)

### Demo B.2 — Sprint 2 Event Editing (`Q-01`), Deadline (`F-10`) & Backend Access Protection
- **Feature / AC IDs:** `F-09` (`AC-903`, `AC-906`, `AC-907`), `F-10` (`AC-1004`), `BR-07`, `R-01`
- **Roles:** `ORG-1`, `ORG-2`, `PART-1`, `PART-2`
- **Brief Steps & Expected vs. Actual Results:**
  1. `ORG-1` tries reducing `capacity` to `4` on an event with `5` confirmed registrations (`Q-01`) -> Expected `409 CAPACITY_BELOW_CONFIRMED`; Actual: **`409 CAPACITY_BELOW_CONFIRMED`**.
  2. `PART-1` attempts `PATCH /api/events/:id` -> Expected `403 FORBIDDEN`; Actual: **`403 FORBIDDEN`**.
  3. `ORG-2` (non-owner) attempts `PATCH /api/events/:id` -> Expected `404 NOT_FOUND`; Actual: **`404 NOT_FOUND`** (zero existence leak).
  4. `ORG-1` sets `registrationDeadline` to 1 hour ago (`200 OK`); `PART-2` calls `POST /api/events/:id/registrations` -> Expected `409 REGISTRATION_CLOSED`; Actual: **`409 REGISTRATION_CLOSED`**.
- **Tested Version:** Release Candidate commit `3ab2bd9`.

![Figure B.2: Sprint 2 Edit Q-01, Deadline & Backend Protection Demo](./evidence/screenshots/D2-demo-sprint2-edit-security.png)

### Sprint 2 & Sprint 3 TDD Red-to-Green Progression
Every feature (`F-07`..`F-11`) followed strict TDD: failing unit/integration tests were committed and captured (**RED** in `docs/evidence/F-07..F-11-red.txt`) before implementing production code (**GREEN** in `docs/evidence/F-07..F-11-green.txt`).

![Figure B.3: TDD Red-to-Green Evidence for F-07..F-11](./evidence/screenshots/D2-tdd-sprint2-3.png)

<div class="page-break"></div>

# Part C: Sprint 3 Contracts and Working Progress
*(Rubric Part C — 15 points)*

## C.1 Complete Sprint 3 Feature Contracts (`F-11` and `F-12`)

### C.1.1 Engineering Contract F-11: Participant Check-in (Implemented & Verified in Deliverable 2)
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

---

### C.1.2 Engineering Contract F-12: Attendance Report (Planned — Remaining Sprint 3 Scope)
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
Scheduled for full implementation, RED -> GREEN TDD evidence, regression tests, teammate PR review, and live GCP deployment by **13 December 2026**.

## Revision history
| Version | Date | Author | Justification |
|---|---|---|---|
| 1.0 | 2026-12-10 | B | Initial Sprint 3 contract authored in Deliverable 2 prior to implementation |

---

## C.2 Sprint 3 Working Progress Demonstration (`F-11` Check-in)

- **Feature / AC IDs:** `F-11` (`AC-1101`, `AC-1102`, `AC-1103`, `AC-1105`, `AC-1106`, `AC-1107`)
- **TDD Commits & PR:** RED `5ceea67` (`F-11-red.txt`: 10/10 failing) -> GREEN `ea846ee` (`F-11-green.txt`: 10/10 passing), reviewed by `@ImanolLabarrere` in **PR #84** (merged `8e066f3`).
- **Execution Steps & Actual Results (Commit `3ab2bd9`):**
  1. `ORG-1` calls `POST /api/events/:id/registrations/:regId/check-in` for promoted `CONFIRMED` participant `PART-3` -> **`200 OK`**, `checkedInAt` ISO timestamp persisted in PostgreSQL, participant object exposes only `{ id, email }`.
  2. `ORG-1` repeats check-in on same registration -> **`409 ALREADY_CHECKED_IN`**.
  3. `ORG-1` attempts check-in on `CANCELLED` registration (`PART-1`) -> **`409 NOT_CONFIRMED`**.
  4. `PART-2` calls check-in endpoint -> **`403 FORBIDDEN`**.
  5. `ORG-2` (non-owner) calls check-in on `ORG-1`'s event -> **`404 NOT_FOUND`**.

![Figure C.1: Sprint 3 Participant Check-in (F-11) Program Demonstration](./evidence/screenshots/D2-demo-sprint3-checkin.png)

---

## C.3 Explicit Remaining-Work Plan (Completion by 13 December 2026)

| Feature or defect | Current status | Remaining action | Owner and target |
|---|---|---|---|
| **F-12** Attendance Report (`FR-12`, `BR-07`, `NFR-01`, `NFR-07`) | Contract & STS specified (`docs/sprints/sprint-3/F-12-attendance-report.md`); **0/5 AC implemented, 0/5 tests executed** (commit `3ab2bd9`) | Implement `computeAttendanceSummary` & `GET /api/events/:id/attendance`; execute TDD RED -> GREEN (`TEST-1201..1205` for `AC-1201..1205`); add to regression suite; teammate PR review & merge | Xavier Gobert (`@hoshiiiix`) & Imanol Labarrere (`@ImanolLabarrere`); **2026-12-12** |
| **DEF-01** Interactive Frontend UI Screens | Backend REST API & HTML landing probe complete; `F-01`..`F-11` verified via Vitest + Playwright API E2E on `3ab2bd9` | Finalize Sprint 3 UI / final walkthrough and verify end-to-end user flows if required for final video | Both students; **2026-12-13** |
| **DEF-02** Prisma `P2024` Pool Timeout Error Mapping | Low-priority review note from PR #20; current tests pass within 10s timeout on `3ab2bd9` | Map Prisma `P2024` timeout to `503 SERVICE_UNAVAILABLE` in global Express error handler | Xavier Gobert (`@hoshiiiix`); **2026-12-12** |
| **Sprint 3 Final UAT, Video & Release** | Sprint 1 UAT plan ready (`docs/labs/lab-06/uat-plan.md`); candidate `3ab2bd9` deployed on Cloud Run | Re-run full UAT across `F-01`..`F-12`, deploy final `v1.0.0` release on Cloud Run, record final demonstration video, submit Deliverable 3 | Both students; **2026-12-13** |

<div class="page-break"></div>

# Part D: Updated Requirements and Test Traceability
*(Rubric Part D — 10 points)*

## D.1 Updated Software Requirements Specification (SRS v2.0)
# SRS — Event Registration and Attendance System (v2.0)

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
| NFR-01 | Any request to a protected endpoint without a valid session returns 401 and a body that contains no private data (no draft, no registration, no user data) | API test calling every protected endpoint without a cookie/token | Sprint 1 / Sprint 1, re-run in Sprint 2 & Sprint 3 |
| NFR-02 | Passwords are stored only as argon2id hashes; no plaintext password exists in the database | Integration test: the stored hash starts with `$argon2id$` and differs from the password | Sprint 1 / Sprint 1 |
| NFR-03 | With 20 simultaneous registration requests from 20 distinct participants for the last remaining place, exactly 1 request succeeds (201), 19 receive 409 EVENT_FULL, and confirmed registrations equal the capacity | Integration test on the real PostgreSQL database with `Promise.all` (no mock) | Sprint 1 / Sprint 1 & Sprint 2 |
| NFR-04 | Data survives a restart: the number of events and registrations after restarting the API and the database container equals the number before | Documented manual procedure with before/after counts (Sprint 1); repeated on Cloud Run (Lab 5 & Deliverable 2) | Sprint 1, Lab 5, Sprint 2 |
| NFR-05 | No secret is stored in Git: `.env` is not tracked, `.env.example` contains placeholders only | Release check: `git ls-files` lists no `.env`; manual review of `.env.example` | Sprint 1 / Sprint 1, re-verified Sprint 2 |
| NFR-06 | A session expires after 8 hours; an expired or logged-out session cookie/token is rejected with 401 | Integration test: set `expiresAt` in the past, then call `/api/auth/me`; call `/api/auth/me` with a logged-out session | Sprint 1 / Sprint 1 |
| NFR-07 | Error responses never contain a stack trace, SQL text or password hash | API test: provoke validation and server errors and inspect the response bodies | Sprint 1 / Sprint 2 & Sprint 3 regression |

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

---

## D.2 Updated Feature Inventory (v2.0)
# Feature Inventory (v2.0)

Every functional requirement (FR), business rule (BR) and non-functional requirement (NFR) of the SRS is allocated to a feature or to a named system responsibility.

## 1. Features

| ID | Feature | Description | Requirements | Depends on | Sprint |
|---|---|---|---|---|---|
| F-01 | Authentication | Login with email and password, logout, current user, server-side role checks | FR-01, NFR-01, NFR-02, NFR-06 | none | 1 |
| F-02 | Create and publish an event | An organizer creates a draft (title, date, capacity, optional deadline) and publishes their own event if its date is in the future | FR-02, FR-03, BR-01, BR-02, BR-07 | F-01 | 1 (extended 2) |
| F-03 | Browse published events | An authenticated user lists and opens published events; drafts are invisible to participants; exposes remaining places & waitlist counts | FR-04, BR-06 | F-01, F-02 | 1 (extended 2) |
| F-04 | Register for an event | A participant registers for a published event; capacity, duplicate, deadline and past-event rules; safe under concurrent requests | FR-05, BR-03, BR-04, BR-05, NFR-03 | F-01, F-02, F-03 | 1 (extended 2) |
| F-05 | My registrations | A participant lists and opens their own registrations only | FR-06, BR-09 | F-04 | 1 |
| F-06 | Organizer view of registrations | An organizer lists the registrations of their own event | FR-06, BR-07 | F-02, F-04 | 1 |
| F-07 | Cancel a registration | A participant cancels their own confirmed or waitlisted registration; triggers FIFO promotion if confirmed; blocks re-registration (`BR-03`) | FR-07, BR-03, BR-09 | F-04 | 2 |
| F-08 | Waiting list | When an event is full, a participant joins a waiting list limited to floor(20% of capacity); FIFO promotion when confirmed registration cancels | FR-08, BR-04, BR-08, NFR-03 | F-04, F-07 | 2 |
| F-09 | Edit an event | An organizer edits title, date, capacity and deadline of their own event (`Q-01` rejects capacity < confirmedCount) | FR-09, BR-01, BR-02, BR-07 | F-02 | 2 |
| F-10 | Registration deadline | An organizer sets an optional deadline per event (`<= startsAt`); registration and waitlist after deadline are rejected (`409 REGISTRATION_CLOSED`) | FR-10, D-15 | F-02, F-04 | 2 |
| F-11 | Check-in | An organizer records the check-in (`checkedInAt`) of a confirmed participant for their own published event | FR-11, BR-07, D-16 | F-04 | 3 |
| F-12 | Attendance report | An organizer views the attendance summary (confirmed, checked-in, absent, rate) and attendee list of their own event | FR-12, BR-07 | F-11 | 3 |

## 2. Cross-cutting system responsibilities

| ID | Responsibility | Requirements | Established and verified |
|---|---|---|---|
| R-01 | Backend authorization (session check, role check, ownership check) applied to every protected endpoint | NFR-01, BR-07, BR-09 | Established in F-01 (Sprint 1), re-verified in Sprint 2 & Sprint 3 |
| R-02 | Database integrity: constraints and migrations | BR-01, BR-03, BR-04 | Sprint 1, additive migration in Sprint 2 |
| R-03 | Reproducible setup: seed data, environment configuration, Docker, Cloud Run deploy, no secrets in Git | NFR-04, NFR-05 | Sprint 1, Lab 5, Sprint 2 |
| R-04 | Safe error handling: uniform error format, no internal details leaked | NFR-07 | Sprint 1, Sprint 2, Sprint 3 regression |

## 3. Coverage check

| Requirement | Covered by |
|---|---|
| FR-01 | F-01 |
| FR-02, FR-03 | F-02 |
| FR-04 | F-03 |
| FR-05 | F-04 |
| FR-06 | F-05 (participant), F-06 (organizer) |
| FR-07 | F-07 |
| FR-08 | F-08 |
| FR-09 | F-09 |
| FR-10 | F-10 |
| FR-11 | F-11 |
| FR-12 | F-12 |
| BR-01 | F-02, F-09, R-02 |
| BR-02 | F-02, F-09 |
| BR-03 | F-04, F-07, R-02 |
| BR-04 | F-04, F-08, R-02 |
| BR-05 | F-04, F-08 |
| BR-06 | F-03 |
| BR-07 | F-02, F-06, F-09, F-11, F-12, R-01 |
| BR-08 | F-08 |
| BR-09 | F-05, F-07, R-01 |
| NFR-01..NFR-07 | R-01..R-04 and feature contracts |

Uncovered requirements: none.

## Revision history
| Version | Date | Author | Justification |
|---|---|---|---|
| 1.0 | 2026-11-06 | A & B | Sprint 1 feature inventory |
| 2.0 | 2026-12-10 | B | Updated dependencies, BR linkages, and Sprint 2/3 feature descriptions before Sprint 2 implementation |

---

## D.3 Updated System-Level SDS (v2.0)
# System-Level SDS (v2.0)

## 1. Architecture and stack
Modular monolith: HTTP API (Express/TypeScript) → PostgreSQL (Prisma ORM), deployed as a Docker container on Google Cloud Run with Cloud SQL.
- API: authentication, authorization, validation (zod), business rules `BR-01` to `BR-09`, `Q-01`, `D-12` to `D-16`.
- Database: integrity constraints (`UNIQUE(eventId, userId)`, `CHECK capacity > 0`, foreign keys).
- Critical rules (capacity, duplicates, waiting list cap, FIFO auto-promotion on cancel) are enforced server-side inside database transactions using `SELECT ... FOR UPDATE` on the `Event` row.

## 2. Data model
| Entity | Main fields | Constraints |
|---|---|---|
| User | id, email, passwordHash, role | unique email; role in {PARTICIPANT, ORGANIZER} |
| Session | id (random token), userId, expiresAt | cascade delete with the user |
| Event | id, title, startsAt, capacity, status, registrationDeadline (nullable, Sprint 2), organizerId | capacity > 0; status in {DRAFT, PUBLISHED}; registrationDeadline <= startsAt if set; organizerId -> User |
| Registration | id, eventId, userId, status, createdAt, checkedInAt (nullable, Sprint 3) | UNIQUE(eventId, userId); status in {CONFIRMED, WAITLISTED, CANCELLED} |

```mermaid
erDiagram
  USER ||--o{ SESSION : has
  USER ||--o{ EVENT : organizes
  USER ||--o{ REGISTRATION : makes
  EVENT ||--o{ REGISTRATION : receives
```

## 3. Migrations and demo data
Prisma additive migrations (`npx prisma migrate dev` / `npx prisma migrate deploy`):
- `20261105125305_init`: Sprint 1 baseline (`User`, `Session`, `Event`, `Registration`, `capacity_positive` constraint)
- Sprint 2 additive migration: adds `WAITLISTED` and `CANCELLED` to `RegStatus`, `registrationDeadline` to `Event`, and `checkedInAt` to `Registration`.
Seed (`npm run db:seed`): idempotent in production when users exist (`FORCE_SEED=true` to reset); 2 organizers, 3 participants, 4 synthetic events.

## 4. API & Permissions (v2.0)

### 4.1 Endpoints

| Method and path | Feature | Success |
|---|---|---|
| `GET /api/health`, `GET /api/ready` | Cloud Ops | 200 ok / ready (503 unready) |
| `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | F-01 | 200 / 204 / 200 |
| `POST /api/events`, `POST /api/events/:id/publish` | F-02 | 201 / 200 |
| `PATCH /api/events/:id` | F-09, F-10 | 200, updated event |
| `GET /api/events`, `GET /api/events/mine`, `GET /api/events/:id` | F-03 | 200 |
| `POST /api/events/:id/registrations` | F-04, F-10 | 201 CONFIRMED |
| `POST /api/events/:id/waitlist` | F-08, F-10 | 201 WAITLISTED |
| `GET /api/registrations`, `GET /api/registrations/:id` | F-05 | 200 |
| `POST /api/registrations/:id/cancel` | F-07, F-08 | 200 CANCELLED (+ FIFO promotion if applicable) |
| `GET /api/events/:id/registrations` | F-06 | 200 |
| `POST /api/events/:id/registrations/:regId/check-in` | F-11 | 200 checked-in registration |
| `GET /api/events/:id/attendance` | F-12 | 200 attendance summary & attendees (Sprint 3 planned) |

### 4.2 Role and permission matrix

| Operation | Anonymous | Participant | Organizer |
|---|---|---|---|
| Auth endpoints (`login` / `logout` / `me`) | login yes; others no | yes | yes |
| List / open published events | 401 | yes | yes |
| List own events / open own draft | 401 | 403 (/mine), 404 (draft) | own only (404 otherwise) |
| Create / edit / publish event | 401 | 403 | own only (404 otherwise) |
| Register or join waitlist | 401 | yes | 403 |
| List / open / cancel own registration | 401 | own only (404 otherwise) | 403 |
| View event registrations / check-in / attendance | 401 | 403 | own event only (404 otherwise) |

## 5. Error Conventions (`D-08`)
All errors return `{ "error": { "code": "<CODE>", "message": "<Message>" } }` with no stack traces, SQL, or password hashes (`NFR-07`):
- `400 VALIDATION_ERROR`
- `401 UNAUTHENTICATED`, `401 INVALID_CREDENTIALS`
- `403 FORBIDDEN`
- `404 NOT_FOUND`
- `409 ALREADY_PUBLISHED`, `409 EVENT_IN_PAST`, `409 EVENT_FULL`, `409 ALREADY_REGISTERED`, `409 REGISTRATION_CLOSED`, `409 CAPACITY_BELOW_CONFIRMED`, `409 ALREADY_CANCELLED`, `409 EVENT_NOT_FULL`, `409 WAITLIST_FULL`, `409 EVENT_NOT_PUBLISHED`, `409 NOT_CONFIRMED`, `409 ALREADY_CHECKED_IN`

## Revision history
| Version | Date | Author | Justification |
|---|---|---|---|
| 1.0 | 2026-11-06 | A & B | Sprint 1 baseline SDS |
| 2.0 | 2026-12-10 | B | Added Sprint 2 & Sprint 3 data model fields, routes (`F-07`–`F-12`), permission rows, and `409` conflict codes |

---

## D.4 Updated Three-Sprint Plan (v2.1)
# Three-Sprint Plan (v2.1)

| Sprint | Goal | Features | Dependencies | Status |
|---|---|---|---|---|
| 1 (8 Nov) | Vertical slice with authentication, permissions, persistence | F-01 Auth, F-02 Events, F-03 Browse, F-04 Registration, F-05 My registrations, F-06 Organizer view | None | Complete & Released (`v0.1.0-sprint1`) |
| 2 (29 Nov / Deliverable 2) | Core expansion | F-07 Cancel registration, F-08 20% Waiting list + promotion, F-09 Edit event, F-10 Registration deadline | Sprint 1 | Complete & Verified (`AC-701..1007`, `TEST-701..1006`, cross-feature regression `REG-01..03`) |
| 3 (13 Dec) | Completion and hardening | F-11 Check-in (**implemented & tested in Deliverable 2**), F-12 Attendance report (**remaining**), final UAT re-tests, hardening | Sprint 2 | **In Progress:** `F-11` complete (`AC-1101..1107` passing); `F-12` contracted & scheduled by 13 Dec |

## Revision history
| Version | Date | Author | Justification |
|---|---|---|---|
| 1.0 | 2026-11-06 | A & B | Initial three-sprint plan |
| 2.0 | 2026-12-10 | B | Recorded Sprint 1 completion and Deliverable 2 Sprint 2/3 allocations |
| 2.1 | 2026-12-10 | A | Recorded Sprint 2 completion (`F-07`..`F-10`) and Sprint 3 `F-11` tested progress; kept `F-12` explicitly scheduled by 13 Dec |

---

## D.5 Complete Requirements-to-Test Traceability Matrix & Coverage Gaps (v2.0)
# Requirements & Test Traceability Matrix (v2.0)

**Baseline Version:** Deliverable 2 (`Sprint 2 Complete + Sprint 3 F-11 Working Progress`)  
**Updated:** 2026-12-10 | **Owners:** Xavier Gobert (`69540460003`) & Imanol Labarrere (`69540460013`)

> **Honest Status Rule:** Only tests that have actually been implemented and executed on the current branch are marked **PASS**. Unimplemented Sprint 3 work (`F-12`) and its planned checks (`TEST-1201..1205`) are explicitly marked **PLANNED** — never marked "done".

---

## 1. Functional Requirements Traceability (`FR-01` .. `FR-12`)

| Req | Feature / Resp. | Sprint | AC / Verification | Planned Test(s) | Actual File / Test or Measurement | Result & Version |
|---|---|---|---|---|---|---|
| **FR-01** | **F-01** Authentication | 1 | `AC-101`..`AC-114` (login, logout, `/me`, session TTL, privacy) | `TEST-101`..`TEST-114` | `tests/unit/auth-unit.test.ts` (`TEST-101..102`), `tests/integration/auth.test.ts` (`TEST-103..113`), `tests/e2e/journey.spec.ts` (`TEST-114`) | **PASS** (23 Vitest + 1 E2E, `v1.0` / `v2.0`) |
| **FR-02** | **F-02** Create event (extended with optional `registrationDeadline` in Sprint 2) | 1 (ext. 2) | `AC-201`..`AC-205`, `AC-212`, `AC-213`, `AC-1001`, `AC-1002` | `TEST-201`, `TEST-203`..`207`, `TEST-214`, `TEST-215`, `TEST-1002` | `tests/unit/event-rules.test.ts`, `tests/integration/events-manage.test.ts`, `tests/integration/event-constraints.test.ts`, `tests/integration/events-edit-deadline.test.ts` | **PASS** (`v2.0`) |
| **FR-03** | **F-02** Publish own event | 1 | `AC-206`..`AC-211` (owner publish future draft) | `TEST-202`, `TEST-208`..`213`, `TEST-216` | `tests/unit/event-rules.test.ts` (`TEST-202`), `tests/integration/events-manage.test.ts` (`TEST-208..213`), `tests/e2e/journey.spec.ts` (`E2E-02`) | **PASS** (`v1.0` / `v2.0`) |
| **FR-04** | **F-03** Browse published events (extended with waitlist counters & deadline in Sprint 2) | 1 (ext. 2) | `AC-301`..`AC-313`, `AC-803` | `TEST-301`..`TEST-314`, `TEST-803` | `tests/unit/browse-unit.test.ts`, `tests/integration/browse.test.ts`, `tests/integration/waitlist.test.ts`, `tests/e2e/journey.spec.ts` (`E2E-02`) | **PASS** (`v2.0`) |
| **FR-05** | **F-04** Register for event (extended with deadline `D-15` in Sprint 2) | 1 (ext. 2) | `AC-401`..`AC-412`, `AC-1003`, `AC-1004` | `TEST-401`..`TEST-414`, `TEST-1003`, `TEST-1004` | `tests/unit/registration-rules.test.ts`, `tests/integration/register.test.ts`, `tests/integration/events-edit-deadline.test.ts`, `tests/e2e/journey.spec.ts` | **PASS** (`v2.0`) |
| **FR-06** | **F-05** My registrations; **F-06** Organizer view | 1 (ext. 2) | `AC-501`..`AC-508`; `AC-601`..`AC-609` (`F-06` adds `waitlistedCount` in Sprint 2) | `TEST-501`..`TEST-509`; `TEST-601`..`TEST-610` | `tests/integration/my-registrations.test.ts`, `tests/integration/organizer-view.test.ts`, `tests/integration/regression-sprint2.test.ts` (`REG-03`), `tests/e2e/journey.spec.ts` (`E2E-02`) | **PASS** (`v2.0`) |
| **FR-07** | **F-07** Cancel registration | 2 | `AC-701`..`AC-708` (cancel CONFIRMED/WAITLISTED, reject past/duplicate, preserve `BR-03`) | `TEST-701`..`TEST-708` | `tests/unit/cancel-unit.test.ts` (`TEST-701`), `tests/integration/cancel.test.ts` (`TEST-702..708`), `tests/e2e/journey.spec.ts` (`E2E-04`) | **PASS** (10 Vitest + E2E, `v2.0`) |
| **FR-08** | **F-08** Waiting list & FIFO promotion | 2 | `AC-801`..`AC-808` (20% cap, `<5 => 0`, FIFO auto-promotion on cancel, 20-client concurrency) | `TEST-801`..`TEST-807` | `tests/unit/waitlist-unit.test.ts` (`TEST-801`), `tests/integration/waitlist.test.ts` (`TEST-802..807`), `tests/integration/regression-sprint2.test.ts` (`REG-03`) | **PASS** (8 Vitest + regression, `v2.0`) |
| **FR-09** | **F-09** Edit event (`PATCH /api/events/:id`) | 2 | `AC-901`..`AC-908` (partial edit, `Q-01` capacity guard, `BR-02` published future check, ownership) | `TEST-901`..`TEST-906` | `tests/unit/event-edit-deadline-unit.test.ts` (`TEST-901`), `tests/integration/events-edit-deadline.test.ts` (`TEST-902..906`), `tests/e2e/journey.spec.ts` (`E2E-04`) | **PASS** (Vitest + E2E, `v2.0`) |
| **FR-10** | **F-10** Registration deadline | 2 | `AC-1001`..`AC-1007` (`deadline <= startsAt`, `409 REGISTRATION_CLOSED`, clear via `null`, organizer unblocked) | `TEST-1001`..`TEST-1006` | `tests/unit/event-edit-deadline-unit.test.ts` (`TEST-1001`), `tests/integration/events-edit-deadline.test.ts` (`TEST-1002..1006`), `tests/integration/regression-sprint2.test.ts` (`REG-03`), `tests/e2e/journey.spec.ts` (`E2E-04`) | **PASS** (Vitest + E2E, `v2.0`) |
| **FR-11** | **F-11** Participant check-in | 3 (in D2) | `AC-1101`..`AC-1107` (owner check-in on `PUBLISHED` + `CONFIRMED`, duplicate `409`, privacy) | `TEST-1101`..`TEST-1107` | `tests/unit/checkin-unit.test.ts` (`TEST-1101`), `tests/integration/checkin.test.ts` (`TEST-1102..1107`), `tests/integration/regression-sprint2.test.ts` (`REG-03`), `tests/e2e/journey.spec.ts` (`E2E-04`) | **PASS** (10 Vitest + regression + E2E, `v2.0`) |
| **FR-12** | **F-12** Attendance report | 3 (remaining) | `AC-1201`..`AC-1205` (`GET /api/events/:id/attendance`, counts, rate, ownership, privacy) | `TEST-1201`..`TEST-1205` | Contract authored in `docs/sprints/sprint-3/F-12-attendance-report.md`; **code & tests not yet implemented** | **PLANNED** (Target: **2026-12-12**, before 13 Dec) |

---

## 2. Business Rules & Decisions Traceability (`BR-01` .. `BR-09`, `Q-01`, `D-12` .. `D-16`)

| Rule / Decision | Feature(s) / Resp. | Sprint | AC / Verification | Planned Test(s) | Actual File / Test or Measurement | Result & Version |
|---|---|---|---|---|---|---|
| **BR-01** Capacity strictly positive integer (`1..10000`) | `F-02`, `F-09`, `R-02` | 1 & 2 | `AC-202`, `AC-212`, `AC-905` | `TEST-201`, `TEST-204`, `TEST-214`, `TEST-901` | `tests/unit/event-rules.test.ts`, `tests/integration/events-manage.test.ts`, `tests/integration/event-constraints.test.ts`, `tests/unit/event-edit-deadline-unit.test.ts` | **PASS** (`v2.0`) |
| **BR-02** Published event date must be in future | `F-02`, `F-09` | 1 & 2 | `AC-207`, `AC-904` | `TEST-202`, `TEST-209`, `TEST-904` | `tests/unit/event-rules.test.ts`, `tests/integration/events-manage.test.ts`, `tests/integration/events-edit-deadline.test.ts` | **PASS** (`v2.0`) |
| **BR-03** At most 1 registration per user/event permanently (no re-reg after cancel) | `F-04`, `F-07`, `F-08`, `R-02` | 1 & 2 | `AC-403`, `AC-410`, `AC-411`, `AC-705`, `AC-808` | `TEST-401`, `TEST-405`, `TEST-412`, `TEST-413`, `TEST-706`, `TEST-807` | `tests/unit/registration-rules.test.ts`, `tests/integration/register.test.ts`, `tests/integration/cancel.test.ts`, `tests/integration/waitlist.test.ts`, `tests/integration/regression-sprint2.test.ts` (`REG-03`) | **PASS** (`v2.0`) |
| **BR-04** Confirmed registrations never exceed capacity under concurrency | `F-04`, `F-08`, `F-09` (`Q-01`), `R-02` | 1 & 2 | `AC-402`, `AC-409`, `AC-412`, `AC-806`, `AC-903` | `TEST-401`, `TEST-403`, `TEST-404`, `TEST-411`, `TEST-805`, `TEST-903` | `tests/integration/register.test.ts` (`TEST-411` 20 concurrent), `tests/integration/waitlist.test.ts` (`TEST-805`), `tests/integration/events-edit-deadline.test.ts` (`TEST-903`) | **PASS** (`v2.0`) |
| **BR-05** Past event registration/waitlist rejected | `F-04`, `F-08` | 1 & 2 | `AC-404`, `AC-808` | `TEST-401`, `TEST-406`, `TEST-801`, `TEST-807` | `tests/integration/register.test.ts`, `tests/unit/waitlist-unit.test.ts`, `tests/integration/waitlist.test.ts` | **PASS** (`v2.0`) |
| **BR-06** Unpublished (`DRAFT`) event invisible to participants (`404`) | `F-03`, `F-04`, `F-08` | 1 & 2 | `AC-302`..`AC-305`, `AC-405`, `AC-808` | `TEST-302`, `TEST-305`, `TEST-306`, `TEST-407`, `TEST-807` | `tests/integration/browse.test.ts`, `tests/integration/register.test.ts`, `tests/integration/waitlist.test.ts` | **PASS** (`v2.0`) |
| **BR-07** Organizer manages only own events (`404` for non-owner) | `F-02`, `F-06`, `F-09`, `F-11`, `F-12`, `R-01` | 1, 2 & 3 | `AC-209`, `AC-601`..`607`, `AC-906`, `AC-1105`, (`AC-1203` planned) | `TEST-211`, `TEST-601`..`607`, `TEST-905`, `TEST-1106`, (`TEST-1204` planned) | `tests/integration/events-manage.test.ts`, `tests/integration/organizer-view.test.ts`, `tests/integration/events-edit-deadline.test.ts`, `tests/integration/checkin.test.ts`; `F-12` planned | **PASS** (`F-02,06,09,11`) / **PLANNED** (`F-12`) |
| **BR-08** Waiting list capped at `floor(20% of capacity)` (`<5 => 0`) | `F-08` | 2 | `AC-801`..`AC-804`, `AC-807` | `TEST-801`, `TEST-802`, `TEST-803`, `TEST-806` | `tests/unit/waitlist-unit.test.ts` (`TEST-801`), `tests/integration/waitlist.test.ts` (`TEST-802`, `TEST-803`, `TEST-806` 20 concurrent) | **PASS** (`v2.0`) |
| **BR-09** Participant can only view & cancel own registrations (`404` otherwise) | `F-05`, `F-07`, `R-01` | 1 & 2 | `AC-501`, `AC-504`, `AC-505`, `AC-706` | `TEST-501`, `TEST-504`, `TEST-505`, `TEST-707` | `tests/integration/my-registrations.test.ts`, `tests/integration/cancel.test.ts` | **PASS** (`v2.0`) |
| **Q-01** Reject `capacity < confirmedCount` (`409 CAPACITY_BELOW_CONFIRMED`) | `F-09` | 2 | `AC-902`, `AC-903` | `TEST-901`, `TEST-903` | `tests/unit/event-edit-deadline-unit.test.ts`, `tests/integration/events-edit-deadline.test.ts`, `tests/integration/regression-sprint2.test.ts` (`REG-03`) | **PASS** (`v2.0`) |
| **D-12** Reject cancel after event start (`409 EVENT_IN_PAST`) | `F-07` | 2 | `AC-704` | `TEST-701`, `TEST-705` | `tests/unit/cancel-unit.test.ts`, `tests/integration/cancel.test.ts` | **PASS** (`v2.0`) |
| **D-13** FIFO promotion inside `SELECT ... FOR UPDATE` on cancel | `F-07`, `F-08` | 2 | `AC-806` | `TEST-805` | `tests/integration/waitlist.test.ts` (`TEST-805`), `tests/integration/regression-sprint2.test.ts` (`REG-03`) | **PASS** (`v2.0`) |
| **D-15** Optional `registrationDeadline` (`409 REGISTRATION_CLOSED`, organizer unblocked) | `F-10` | 2 | `AC-1001`..`AC-1007` | `TEST-1001`..`TEST-1006` | `tests/unit/event-edit-deadline-unit.test.ts`, `tests/integration/events-edit-deadline.test.ts`, `tests/integration/regression-sprint2.test.ts` (`REG-03`) | **PASS** (`v2.0`) |
| **D-16** Check-in restricted to `PUBLISHED` + `CONFIRMED` + not checked-in | `F-11` | 3 (in D2) | `AC-1101`..`AC-1104` | `TEST-1101`..`TEST-1105` | `tests/unit/checkin-unit.test.ts`, `tests/integration/checkin.test.ts` | **PASS** (`v2.0`) |

---

## 3. Non-Functional Requirements Traceability (`NFR-01` .. `NFR-07`)

| Req | Responsibility & Target | Sprint | Verification Method | Planned Check | Actual File / Measurement | Result & Version |
|---|---|---|---|---|---|---|
| **NFR-01** Unauthenticated protection (`401`, zero private data) | `R-01` (all Sprint 1, 2 & 3 protected endpoints) | 1, 2 & 3 | Call every protected endpoint without cookie/token | `TEST-102, 109, 207, 212, 307, 410, 507, 605, 708, 807, 906, 1107` + `REG-01` | `tests/integration/regression-sprint2.test.ts` (`REG-01` covers all 14 protected endpoints) + individual feature suites; `F-12` `TEST-1205` **PLANNED** | **PASS** (`F-01..F-11`) / **PLANNED** (`F-12`) |
| **NFR-02** Passwords stored only as `$argon2id$` hashes | `F-01` | 1 | Inspect DB `passwordHash` & responses | `TEST-112` | `tests/integration/auth.test.ts` (`TEST-112`) | **PASS** (`v1.0` / `v2.0`) |
| **NFR-03** Concurrency safety under 20 parallel requests (`SELECT ... FOR UPDATE`) | `F-04`, `F-08`, `R-02` | 1 & 2 | 20 concurrent registration (`F-04`) and 20 concurrent waitlist (`F-08`) requests on real PostgreSQL | `TEST-411`, `TEST-806` | `tests/integration/register.test.ts` (`TEST-411`: 1x 201, 19x 409), `tests/integration/waitlist.test.ts` (`TEST-806`: 2x 201, 18x 409) | **PASS** (`v2.0`) |
| **NFR-04** Data survives container/Cloud Run restart | `R-03` | 1, Lab 5, 2 | Before/after persistence count across restart & Cloud SQL deploy | Manual restart & Cloud Run smoke/persistence check | `docs/evidence/nfr-04-restart-persistence.txt`, Lab 5 `C-05`, Deliverable 2 Cloud Run verification | **PASS** (Sprint 1 & Lab 5; re-verified on D2 candidate in Issue #66/#67) |
| **NFR-05** Zero secrets committed in Git (`.env` untracked, `.env.example` placeholders only) | `R-03` | 1 & 2 | `git ls-files \| grep '\.env'` & inspection | Release check | `docs/evidence/nfr-05-no-env-committed.txt` (only `.env.example` tracked) | **PASS** (`v2.0`) |
| **NFR-06** Session 8h TTL & immediate logout revocation | `F-01` | 1 | Expired session & post-logout token rejected with `401` | `TEST-103`, `TEST-110`, `TEST-111` | `tests/integration/auth.test.ts` (`TEST-103, 110, 111`), `tests/e2e/journey.spec.ts` (`TEST-114`) | **PASS** (`v1.0` / `v2.0`) |
| **NFR-07** Safe error format (`D-08`): zero stack traces, SQL, or `passwordHash` | `R-04` | 1, 2 & 3 | Provoke `400`/`401`/`403`/`404`/`409` on all endpoints & inspect response bodies | Feature privacy tests + `REG-02` | `tests/integration/regression-sprint2.test.ts` (`REG-02`), `checkin.test.ts` (`TEST-1102`), `cancel.test.ts` (`TEST-707`), `my-registrations.test.ts` (`TEST-508`), `organizer-view.test.ts` (`TEST-608`) | **PASS** (`F-01..F-11`) / **PLANNED** (`F-12`) |

---

## 4. Explicit Remaining Work & Coverage Gaps (Sprint 3 Completion by 13 December 2026)

| Feature / Item | Current Status | Remaining Action (Missing AC / Verification) | Owner & Target |
|---|---|---|---|
| **F-12 Attendance report** (`FR-12`, `BR-07`, `NFR-01`, `NFR-07`) | **Contract & STS specified** (`docs/sprints/sprint-3/F-12-attendance-report.md`); **0/5 AC implemented**, **0/5 tests executed** | Implement `computeAttendanceSummary` and `GET /api/events/:id/attendance` using TDD (RED -> GREEN `TEST-1201..1205` covering `AC-1201..1205`), add to regression suite, teammate PR review (`@ImanolLabarrere`), deploy to Cloud Run | **Xavier Gobert (`@hoshiiiix`) & Imanol Labarrere (`@ImanolLabarrere`)** — Target: **2026-12-12** (depends on `F-11` merged) |
| **Deliverable 2 Candidate Deployment & Live Proofs** (Issues `#66`–`#68`) | `F-07`..`F-11` implemented & verified locally; release PR & live GCP proofs pending merge into `main` | Merge `#64` and `#65` into `staging` -> Release PR `staging -> main` -> CI/CD deploy to Cloud Run (`s1ef60410`) with SQL migration -> run `deploy/smoke_test.py` + live screenshots -> compile Deliverable 2 PDF | **Xavier Gobert (`@hoshiiiix`) & Imanol Labarrere (`@ImanolLabarrere`)** — Target: **2026-12-10** (Deliverable 2) |
| **Final Sprint 3 UAT Re-tests & Product Release** | Sprint 1 UAT plan authored (`docs/labs/lab-06/uat-plan.md`); final UAT re-tests & video pending Sprint 3 completion | Execute final UAT across `F-01`..`F-12`, resolve any partner UAT findings, record final demo video, tag final release | **Both students** — Target: **2026-12-13** |

---

## 5. Approved Baseline Revisions History

| Version | Date | Author | Summary of Approved Changes |
|---|---|---|---|
| `1.0` | 2026-11-06 | A & B | Sprint 1 baseline traceability (`F-01`..`F-06` verified, `F-07`..`F-12` planned). |
| `1.1` | 2026-11-08 | B | Finalized Sprint 1 AC (`AC-101..609`) and test (`TEST-101..610`) mappings. |
| `2.0` | 2026-12-10 | A (`@hoshiiiix`) | Mapped all Sprint 2 (`F-07`..`F-10`: `AC-701..1007`, `TEST-701..1006`) and Sprint 3 `F-11` (`AC-1101..1107`, `TEST-1101..1107`) features, resolved `Q-01` and decisions `D-12`..`D-16`, added cross-feature regression (`REG-01..03`, `E2E-04`), and explicitly marked `F-12` (`AC-1201..1205`, `TEST-1201..1205`) as **PLANNED** remaining Sprint 3 work. |

<div class="page-break"></div>

# Part E: Integrated Release Candidate and Verification
*(Rubric Part E — 15 points)*

## E.1 Build, Automated Test, Regression & E2E Outputs (Commit `3ab2bd9`)

All automated checks ran without skipped or weakened assertions on commit `3ab2bd9` (identical to `main` code & tests):

| Verification Command | Scope | Passing | Failing | Skipped | Evidence File |
|---|---|---:|---:|---:|---|
| `npm test` (`vitest run`) | Unit + DB Integration + Concurrency + Cross-feature Regression (`F-01`..`F-11`, `REG-01..03`) | **150** (21 files) | **0** | **0** | `docs/evidence/test-run-final.txt` |
| `npx playwright test --reporter=list` | E2E API Journeys (`E2E-01`..`E2E-04`) | **4** (4 specs) | **0** | **0** | `docs/evidence/e2e.txt` |
| `bash deploy/tests/test_*.sh` + `unittest test_smoke.py` | Deploy/release script stubs & smoke test unit checks | **100%** (3 Python + shell stubs) | **0** | **0** | CI `test-and-docker` |
| `docker restart a4d-local-db && npx tsx scripts/nfr-04-verify.ts` | `NFR-04` Persistence across PostgreSQL restart | `users=7, events=12, regs=15` (delta 0) | **0** | **0** | `docs/evidence/nfr-04-restart-persistence.txt` |
| `git ls-files \| grep '\.env'` | `NFR-05` Zero secrets in Git | Placeholders only | **0** | **0** | `docs/evidence/nfr-05-no-env-committed.txt` |

![Figure E.1: Full Vitest (21 files / 150 tests), Playwright E2E (4 passed) & NFR-04 Verification](./evidence/screenshots/D2-tests-summary.png)

---

## E.2 Selected Automated Test Code Excerpts

### Excerpt 1: Domain & Cross-Feature Business Rule (`TEST-805` — Atomic FIFO Waitlist Promotion on Cancel)
*File:* `tests/integration/waitlist.test.ts` (lines 122–149)  
*Purpose:* Verifies that cancelling a `CONFIRMED` registration (`F-07`) inside a `SELECT ... FOR UPDATE` transaction atomically promotes the earliest `WAITLISTED` participant (`F-08` / `BR-04` / `D-13`) while leaving later waitlisted users queued.

```typescript
  it("TEST-805 / AC-806: cancelling a CONFIRMED registration promotes earliest WAITLISTED (FIFO)", async () => {
    const ev = await insertEvent({ capacity: 10 });
    const fillers = await makeParticipants(9);
    await prisma.registration.createMany({
      data: fillers.map((u) => ({ eventId: ev.id, userId: u.id, status: "CONFIRMED" as const })),
    });

    const p1Reg = await request(app).post(`/api/events/${ev.id}/registrations`).set("Cookie", part1.cookie);
    expect(p1Reg.status).toBe(201);

    const p2Wl = await request(app).post(`/api/events/${ev.id}/waitlist`).set("Cookie", part2.cookie);
    expect(p2Wl.status).toBe(201);
    const p3Wl = await request(app).post(`/api/events/${ev.id}/waitlist`).set("Cookie", part3.cookie);
    expect(p3Wl.status).toBe(201);

    const cancelRes = await request(app)
      .post(`/api/registrations/${p1Reg.body.id}/cancel`)
      .set("Cookie", part1.cookie);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.status).toBe("CANCELLED");
    expect(cancelRes.body.promotedRegistrationId).toBe(p2Wl.body.id);

    const p2Row = await prisma.registration.findUniqueOrThrow({ where: { id: p2Wl.body.id } });
    const p3Row = await prisma.registration.findUniqueOrThrow({ where: { id: p3Wl.body.id } });
    expect(p2Row.status).toBe("CONFIRMED");
    expect(p3Row.status).toBe("WAITLISTED");
    expect(await prisma.registration.count({ where: { eventId: ev.id, status: "CONFIRMED" } })).toBe(10);
  });
```
*Execution Result:* **PASS** (verified in `tests/integration/waitlist.test.ts` and cross-feature `REG-03` in `tests/integration/regression-sprint2.test.ts`).

### Excerpt 2: Access & Ownership Restriction (`TEST-1106` & `TEST-1107` — Check-in Authorization)
*File:* `tests/integration/checkin.test.ts` (lines 152–202)  
*Purpose:* Verifies `BR-07` ownership hiding (identical `404 NOT_FOUND` for non-owner organizer, mismatched `regId`, unknown UUID, malformed ID with zero email leak) and `R-01` / `NFR-01` role enforcement (`403 FORBIDDEN` for participant, `401 UNAUTHENTICATED` for anonymous).

```typescript
  it("TEST-1106 / AC-1105: returns identical 404 NOT_FOUND for non-owner organizer, mismatched event/reg, unknown UUID, and malformed ID", async () => {
    const ev1 = await insertEvent({ organizerId: org1.id });
    const ev2 = await insertEvent({ organizerId: org1.id });
    const reg1 = await prisma.registration.create({
      data: { eventId: ev1.id, userId: part1.id, status: "CONFIRMED" },
    });
    const reg2 = await prisma.registration.create({
      data: { eventId: ev2.id, userId: part3.id, status: "CONFIRMED" },
    });

    const nonOwner = await request(app)
      .post(`/api/events/${ev1.id}/registrations/${reg1.id}/check-in`)
      .set("Cookie", org2.cookie);
    const mismatchedReg = await request(app)
      .post(`/api/events/${ev1.id}/registrations/${reg2.id}/check-in`)
      .set("Cookie", org1.cookie);
    const unknownEvent = await request(app)
      .post(`/api/events/00000000-0000-0000-0000-000000000000/registrations/${reg1.id}/check-in`)
      .set("Cookie", org1.cookie);
    const unknownReg = await request(app)
      .post(`/api/events/${ev1.id}/registrations/00000000-0000-0000-0000-000000000000/check-in`)
      .set("Cookie", org1.cookie);
    const malformed = await request(app)
      .post("/api/events/not-a-uuid/registrations/bad-id/check-in")
      .set("Cookie", org1.cookie);

    for (const res of [nonOwner, mismatchedReg, unknownEvent, unknownReg, malformed]) {
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe("NOT_FOUND");
      expect(JSON.stringify(res.body)).not.toContain("@example.test");
    }
    expect(nonOwner.body).toEqual(unknownEvent.body);
    expect(mismatchedReg.body).toEqual(unknownReg.body);
  });

  it("TEST-1107 / AC-1106: participant receives 403 FORBIDDEN and anonymous receives 401 UNAUTHENTICATED", async () => {
    const ev = await insertEvent();
    const reg = await prisma.registration.create({
      data: { eventId: ev.id, userId: part1.id, status: "CONFIRMED" },
    });

    const partRes = await request(app)
      .post(`/api/events/${ev.id}/registrations/${reg.id}/check-in`)
      .set("Cookie", part1.cookie);
    expect(partRes.status).toBe(403);
    expect(partRes.body.error.code).toBe("FORBIDDEN");

    const anonRes = await request(app).post(`/api/events/${ev.id}/registrations/${reg.id}/check-in`);
    expect(anonRes.status).toBe(401);
    expect(anonRes.body.error.code).toBe("UNAUTHENTICATED");
  });
```
*Execution Result:* **PASS** (10/10 in `F-11-green.txt` and 150/150 in `test-run-final.txt`).

---

## E.3 Selected Issue / Pull Request / Release Chains

### Chain 1: Issue #63 -> PR #73 (`F-08` Waiting List & FIFO Auto-Promotion) -> PR #86 (`main`)
- **Branch:** `feat/sprint2-waitlist` -> `staging` (then `staging` -> `main`)
- **Author:** Imanol Labarrere (`@ImanolLabarrere`) | **Reviewer & Merger:** Xavier Gobert (`@hoshiiiix`)
- **Timeline & Review:**
  - `2026-12-10T15:44:35+07:00`: Commit `3a9c5ae` implements `F-08` in TDD (`F-08-red.txt` -> `F-08-green.txt`, 20-request concurrency test `TEST-806`).
  - `2026-12-10T11:17:52Z`: Reviewed and approved by `@hoshiiiix` (`"18/18 test pass"`) and merged into `staging` as `99d2bb7`.
  - `2026-12-10T12:12:13Z`: Promoted to `main` in Release **PR #86** (`3ab2bd9`) and deployed to Cloud Run revision `s1ef60410-00004-xvk`.

### Chain 2: Issue #64 -> PR #84 (`F-11` Sprint 3 Participant Check-in) -> PR #86 (`main`)
- **Branch:** `feat/sprint3-checkin` -> `staging` (then `staging` -> `main`)
- **Author:** Xavier Gobert (`@hoshiiiix`) | **Reviewer & Merger:** Imanol Labarrere (`@ImanolLabarrere`)
- **Timeline & Review:**
  - `5ceea67`: RED commit adding failing `TEST-1101..1107` (`F-11-red.txt`).
  - `ea846ee`: GREEN commit implementing `canCheckIn` and `POST /api/events/:id/registrations/:regId/check-in` (`F-11-green.txt`).
  - CI `test-and-docker` run `#48538453235` passed; reviewed and approved by `@ImanolLabarrere` (`"I approve, all good"`), merged into `staging` as `8e066f3` (`2026-12-10T11:55:11Z`), then released to `main` in **PR #86** (`3ab2bd9`).

---

## E.4 GCP Cloud Run Deployment & Post-Deploy Verification (`s1ef60410`)

1. **CI/CD Workflow:** GitHub Actions `Deploy to Google Cloud` run `#48543134178` triggered on merge of **PR #86** (`3ab2bd9`) into `main`:
   - `test / test-and-docker`: Applied migrations `20261105125305_init` & `20261210082209_sprint2_waitlist_cancel_deadline_checkin`, seeded DB, passed **21 files / 150 Vitest tests** in `13.91s`, built production Docker image.
   - `deploy`: Built and pushed `asia-southeast1-docker.pkg.dev/cpe-se-course-2026/s1ef60410/s1ef60410:3ab2bd970295ae7daeb6d3ebb451a9540d8b6d0c` (digest `sha256:651b35ba08665aac9696885a7f79595723416c0bfbbf74b94282247108ba88c6`), ran Cloud Run migration job `s1ef60410-migrate-jpv9v`, and deployed Cloud Run revision **`s1ef60410-00004-xvk`** serving 100% traffic.
2. **Post-Deploy Live Smoke & Public Endpoint Checks:**
   - `python3 deploy/smoke_test.py https://s1ef60410-4d7hbszvwq-as.a.run.app`: `PASS /api/health`, `PASS /api/ready`, `PASS /`, `PASS /api/categories`.
   - Live unauthenticated `NFR-01` probes on `s1ef60410-00004-xvk`: `GET /api/events`, `POST .../waitlist`, and `POST .../check-in` all returned `401 UNAUTHENTICATED`.

![Figure E.2: GitHub Actions Deploy #48543134178 & Reviewed PR Chain](./evidence/screenshots/D2-ci-deploy-run.png)

![Figure E.3: Live Cloud Run Landing Page (Revision s1ef60410-00004-xvk)](./evidence/screenshots/D2-cloudrun-landing.png)

![Figure E.4: Live Cloud Run /api/ready Confirming Cloud SQL Persistence](./evidence/screenshots/D2-cloudrun-ready.png)

---

## E.5 Reproduction & Safe Setup Summary (Zero Secrets)

- **Dependencies:** Node.js `22.12+`, Docker & Docker Compose (PostgreSQL 16), `npm ci`.
- **Environment Variable Names & Safe Examples (`.env.example`):**
  - `PORT=3000`
  - `NODE_ENV=development`
  - `DATABASE_URL=postgresql://a4d:change-me@localhost:5433/a4d?schema=public`
  - `DATABASE_URL_TEST=postgresql://a4d:change-me@localhost:5433/a4d_test?schema=public`
  - `SESSION_TTL_HOURS=8`
  - `SEED_PASSWORD=change-me-demo`
  - `FORCE_SEED=false`
- **Local Build, Migration, Seed & Test Commands (verified in [README.md](https://github.com/ImanolLabarrere/A4D-Event-Registration/blob/main/README.md)):**
  ```bash
  git clone https://github.com/ImanolLabarrere/A4D-Event-Registration.git
  cd A4D-Event-Registration
  git checkout 3ab2bd9
  cp .env.example .env                 # Replace placeholders locally (never commit .env)
  docker compose up -d db              # Start PostgreSQL 16
  npm ci
  npx prisma generate
  npx prisma migrate deploy            # Apply Sprint 1 + Sprint 2/3 schema migrations
  npm run db:seed                      # Seed synthetic accounts (organizer1..2, participant1..3)
  npm test                             # Runs 21 Vitest files / 150 tests against DATABASE_URL_TEST
  npm run test:e2e                     # Runs 4 Playwright E2E journeys
  ```
- **Cloud Run Deployment Procedure:** Automated via [`.github/workflows/deploy.yml`](https://github.com/ImanolLabarrere/A4D-Event-Registration/blob/main/.github/workflows/deploy.yml) using keyless GCP Workload Identity Federation (`WIF_PROVIDER`, `WIF_SERVICE_ACCOUNT`), Secret Manager (`s1ef60410-database-url`, `s1ef60410-admin-password`), Cloud Run Job `s1ef60410-migrate`, and `deploy/smoke_test.py`.
- **Synthetic Test Accounts (passwords stored only in Secret Manager / local `.env`):** `organizer1@example.test`, `organizer2@example.test`, `participant1@example.test`, `participant2@example.test`, `participant3@example.test`.

---

## E.6 Release Readiness Review, 13 December Plan, Team Contributions & AI Declaration

### Readiness Review
The Release Candidate on `main` (`3ab2bd9`) is **ready for Deliverable 2 checkpoint**:
- **Sprint 1 continuity:** 100% preserved and verified.
- **Sprint 2 increment (`F-07`..`F-10`):** 100% implemented, TDD-verified, PR-reviewed, and deployed with SQL migration.
- **Sprint 3 progress (`F-11`, `F-12`):** `F-11` implemented & tested (10/10 Vitest + `REG-03` + `E2E-04`); `F-12` fully specified and tracked honestly as remaining Sprint 3 work.

### Dated Plan to Complete Product by 13 December 2026
| Date | Milestone | Owner |
|---|---|---|
| **2026-12-11** | Implement `F-12` Attendance Report (`computeAttendanceSummary` + `GET /api/events/:id/attendance`) in TDD (`TEST-1201..1205`) & fix `DEF-02` (`P2024` -> `503`) | Xavier Gobert (`@hoshiiiix`) |
| **2026-12-12** | Cross-feature regression across `F-01`..`F-12`, PR reviews, release to `main` & Cloud Run redeploy | Both students |
| **2026-12-13** | Final UAT re-tests, final demonstration video recording, tag `v1.0.0`, and final Deliverable 3 submission | Both students |

### Team Contributions (Deliverable 2)
| Area | Student A — Xavier Gobert (`69540460003`) | Student B — Imanol Labarrere (`69540460013`) |
|---|---|---|
| **Specifications & Traceability** | Updated `docs/traceability.md` (`v2.0`), `docs/sprints/plan.md` (`v2.1`), `continuity-and-changes.md` | Resolved `Q-01`, authored `F-07`..`F-12` contracts, `DoD v2.0`, SRS/Features/SDS `v2.0`, Lab 6 UAT plan |
| **Implementation & Migration** | Implemented `F-11` Check-in (`canCheckIn`, `POST .../check-in`) in TDD | Authored Sprint 2/3 Prisma migration, implemented `F-07`, `F-08`, `F-09`, `F-10` in TDD |
| **Testing & Verification** | Authored `TEST-1101..1107`, `REG-01..03`, `E2E-04`, `verify-candidate.ts`, live Cloud Run checks | Authored `TEST-701..1006` (incl. `TEST-806` 20-client concurrency) |
| **Code Review & Release** | Reviewed/merged PR #69–#73; opened PR #84, #85, #86; generated screenshots & Deliverable 2 PDF | Reviewed/merged PR #84, #85, #86; configured WIF & Cloud Run pipeline |

### AI-Use Declaration
- **AI Tool Used:** Google Antigravity (Gemini & Claude coding agents).
- **Scope:** Assisted with TDD test scaffolding, TypeScript type refinements, verification script generation, screenshot automation, and Markdown/PDF compilation.
- **Human Verification:** All requirements, contracts, business rule precedence, concurrency locking, PR reviews, Cloud Run deployment verification, and test executions were reviewed and verified directly by Xavier Gobert and Imanol Labarrere.

---
*End of CPE 334 Project Deliverable 2 — Group A4D.*
