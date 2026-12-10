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
