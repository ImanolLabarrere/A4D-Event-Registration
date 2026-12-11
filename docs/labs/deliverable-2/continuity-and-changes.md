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
