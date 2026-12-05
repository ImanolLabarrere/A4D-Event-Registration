# Part A — Sprint 1 UAT Plan & Partner Handoff Package

**Product Team:** Group A4D (Section 1) — Imanol Labarrere (`69540460013`) & Xavier Gobert (`69540460003`)  
**Issue:** #49 (`Lab 6 [2/8]`)  
**Repository:** https://github.com/ImanolLabarrere/A4D-Event-Registration  
**Live Deployment URL:** `https://s1ef60410-4d7hbszvwq-as.a.run.app`  
**Tested Baseline Commit:** `d07291a` (Sprint 1 backend + Lab 5 Cloud Run container image digest `sha256:250f5c2ce4a80b31e18a5c01ce550af454552719cd0c7f4da2c4c309a3f2e9fa`)  
**Cloud Run Service / Revision:** `s1ef60410` / `s1ef60410-00003-wsn`

---

## 1. Handoff Overview & Accepted-for-Test Scope

### 1.1 Scope Under Test (Sprint 1 Only)
This UAT plan verifies **delivered Sprint 1 functionality (`F-01` through `F-06`)** against our agreed SRS/SDS and Feature Contracts (`docs/sprints/sprint-1/F-01..F-06.md`):
- **Included in Sprint 1 UAT:**
  - `F-01`: Authentication (`POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`)
  - `F-02`: Organizer event creation & publication (`POST /api/events`, `POST /api/events/:id/publish`)
  - `F-03`: Browse upcoming published events & organizer's own events (`GET /api/events`, `GET /api/events/mine`, `GET /api/events/:id`)
  - `F-04`: Participant registration (`POST /api/events/:id/registrations`) with capacity, duplicate, and past-date rules
  - `F-05`: Participant "My registrations" list & detail (`GET /api/registrations`, `GET /api/registrations/:id`)
  - `F-06`: Organizer view of registrations for owned events (`GET /api/events/:id/registrations`)
- **Explicitly Excluded (Sprint 2 & Sprint 3 scope):** Cancel registration (`F-07`), Waiting list (`F-08`), Edit event (`F-09`), Registration deadline (`F-10`), Check-in (`F-11`), Attendance report (`F-12`).

### 1.2 Architecture & How to Execute Requests
Our Sprint 1 deployment exposes a **REST API** (with HTML status landing page at `/`, health probes `/api/health` and `/api/ready`). Authentication uses either:
- Cookie `sid` (`HttpOnly`, `SameSite=Lax`, `Secure` on HTTPS), **or**
- `Authorization: Bearer <token>` using the `"token"` field returned by `POST /api/auth/login`.

All executable test commands below use `curl` with `Bearer` tokens so any UAT tester can run them cleanly from any terminal without requiring custom tooling.

### 1.3 Safe Synthetic Test Accounts (Zero Secrets in Git/PDF)
> **Private Credentials Notice:** The shared test password is stored in GCP Secret Manager (`s1ef60410-admin-password`) and sent privately to the Partner UAT Team via the agreed course channel. Never write or paste passwords in Git, Issues, or PDFs.

| Label | Email | Role | Usage |
|---|---|---|---|
| **ORG-1** | `organizer1@example.test` | `ORGANIZER` | Creates/publishes events and inspects own event registrations |
| **ORG-2** | `organizer2@example.test` | `ORGANIZER` | Cross-ownership isolation verification (`404` on ORG-1 events) |
| **PART-1** | `participant1@example.test` | `PARTICIPANT` | Normal registration journey and `My registrations` checks |
| **PART-2** | `participant2@example.test` | `PARTICIPANT` | Capacity boundary (`EVENT_FULL`) and cross-ownership isolation (`404` on PART-1 registrations) |
| **PART-3** | `participant3@example.test` | `PARTICIPANT` | Additional participant for multi-user capacity tests |

### 1.4 Execution Order & Cleanup Notes
- `UAT-01` through `UAT-06` are **independent** when testers use unique event titles (e.g., append timestamp or tester initials).
- To keep sessions isolated, call `POST /api/auth/logout` between role switches or store tokens in separate shell variables (`ORG1_TOKEN`, `ORG2_TOKEN`, `PART1_TOKEN`, `PART2_TOKEN`).
- If a clean database slate is required, the Product Team resets via the `s1ef60410-migrate` job with `FORCE_SEED=true`.

---

## 2. Executable Sprint 1 UAT Test Cases

### UAT-01 — Normal Domain Journey (Organizer Publish -> Participant Register -> Organizer Verify)
- **Category:** Normal Domain Journey (Mandatory Category 1)
- **Requirements / AC References:** `F-01` (`AC-101`, `AC-105`), `F-02` (`AC-201`, `AC-206`), `F-03` (`AC-301`, `AC-309`), `F-04` (`AC-401`), `F-06` (`AC-601`, `AC-609`)
- **Purpose:** Verify the core end-to-end Sprint 1 workflow across UI/API and PostgreSQL persistence.
- **Roles:** `ORG-1` (`organizer1@example.test`), `PART-1` (`participant1@example.test`)
- **Preconditions:** Live URL responds `200 {"status":"ready","db":"connected"}` on `GET /api/ready`; tester holds `PASSWORD` from private handoff.
- **Synthetic Inputs:**
  - `title`: `"UAT-01 Normal Workshop"`
  - `startsAt`: `"2027-06-15T10:00:00.000Z"` (future ISO-8601 date)
  - `capacity`: `5`
- **Numbered User Actions:**
  1. Set base URL and sign in as `ORG-1`:
     ```bash
     BASE="https://s1ef60410-4d7hbszvwq-as.a.run.app"
     ORG1_TOKEN=$(curl -s -X POST "$BASE/api/auth/login" \
       -H "Content-Type: application/json" \
       -d '{"email":"organizer1@example.test","password":"<PASSWORD>"}' | jq -r '.token')
     ```
  2. Create a draft event as `ORG-1`:
     ```bash
     EVENT_ID=$(curl -s -X POST "$BASE/api/events" \
       -H "Authorization: Bearer $ORG1_TOKEN" -H "Content-Type: application/json" \
       -d '{"title":"UAT-01 Normal Workshop","startsAt":"2027-06-15T10:00:00.000Z","capacity":5}' | jq -r '.id')
     ```
  3. Publish the event as `ORG-1`:
     ```bash
     curl -i -X POST "$BASE/api/events/$EVENT_ID/publish" -H "Authorization: Bearer $ORG1_TOKEN"
     ```
  4. Sign in as `PART-1` and list published upcoming events:
     ```bash
     PART1_TOKEN=$(curl -s -X POST "$BASE/api/auth/login" \
       -H "Content-Type: application/json" \
       -d '{"email":"participant1@example.test","password":"<PASSWORD>"}' | jq -r '.token')
     curl -i -H "Authorization: Bearer $PART1_TOKEN" "$BASE/api/events"
     ```
  5. Register `PART-1` for `$EVENT_ID`:
     ```bash
     curl -i -X POST "$BASE/api/events/$EVENT_ID/registrations" -H "Authorization: Bearer $PART1_TOKEN"
     ```
  6. Inspect event registrations as `ORG-1` and remaining places as `PART-1`:
     ```bash
     curl -i -H "Authorization: Bearer $ORG1_TOKEN" "$BASE/api/events/$EVENT_ID/registrations"
     curl -i -H "Authorization: Bearer $PART1_TOKEN" "$BASE/api/events/$EVENT_ID"
     ```
- **Expected Results:**
  - Step 1: `200 OK` with `role: "ORGANIZER"` and non-empty `token`.
  - Step 2: `201 Created`, `"status": "DRAFT"`.
  - Step 3: `200 OK`, `"status": "PUBLISHED"`.
  - Step 4: `200 OK`, `$EVENT_ID` appears in the list with `remainingPlaces: 5`.
  - Step 5: `201 Created`, `"status": "CONFIRMED"`, returned registration `id` and `eventId`.
  - Step 6: `ORG-1` receives `200 OK` with `confirmedCount: 1` and `registrations[0].participant.email == "participant1@example.test"`; `PART-1` sees `confirmedCount: 1` and `remainingPlaces: 4`.

---

### UAT-02 — Business Rules & Boundary Conditions (Capacity Full, Duplicate Registration, Past Publish)
- **Category:** Business-Rule / Boundary Case (Mandatory Category 2)
- **Requirements / AC References:** `F-02` (`BR-02`, `AC-207`), `F-04` (`BR-03`, `BR-04`, `AC-402`, `AC-403`, `AC-412`)
- **Purpose:** Confirm capacity boundary enforcement (`N` vs `N+1`), duplicate registration prevention, and rejection of publishing past events.
- **Roles:** `ORG-1`, `PART-1`, `PART-2`
- **Preconditions:** Valid tokens `ORG1_TOKEN`, `PART1_TOKEN`, `PART2_TOKEN`.
- **Synthetic Inputs:**
  - Event A: `{"title":"UAT-02 Cap-1 Event","startsAt":"2027-07-01T10:00:00.000Z","capacity":1}`
  - Event B (past): `{"title":"UAT-02 Past Event","startsAt":"2020-01-01T10:00:00.000Z","capacity":10}`
- **Numbered User Actions:**
  1. `ORG-1` creates and publishes Event A (`capacity: 1`). Save `CAP1_ID`.
  2. `PART-1` registers for `$CAP1_ID` (boundary `N-1 = 0 -> 1`):
     ```bash
     curl -i -X POST "$BASE/api/events/$CAP1_ID/registrations" -H "Authorization: Bearer $PART1_TOKEN"
     ```
  3. `PART-1` attempts a **duplicate** registration for `$CAP1_ID`:
     ```bash
     curl -i -X POST "$BASE/api/events/$CAP1_ID/registrations" -H "Authorization: Bearer $PART1_TOKEN"
     ```
  4. `PART-2` attempts to register for `$CAP1_ID` (now full):
     ```bash
     curl -i -X POST "$BASE/api/events/$CAP1_ID/registrations" -H "Authorization: Bearer $PART2_TOKEN"
     ```
  5. `ORG-1` creates Event B with past date (`2020-01-01T10:00:00.000Z`) and tries to publish it:
     ```bash
     PAST_ID=$(curl -s -X POST "$BASE/api/events" -H "Authorization: Bearer $ORG1_TOKEN" \
       -H "Content-Type: application/json" \
       -d '{"title":"UAT-02 Past Event","startsAt":"2020-01-01T10:00:00.000Z","capacity":10}' | jq -r '.id')
     curl -i -X POST "$BASE/api/events/$PAST_ID/publish" -H "Authorization: Bearer $ORG1_TOKEN"
     ```
- **Expected Results:**
  - Step 2: `201 Created` (`status: "CONFIRMED"`).
  - Step 3: `409 Conflict` with `{"error":{"code":"ALREADY_REGISTERED",...}}`. Confirmed count stays `1`.
  - Step 4: `409 Conflict` with `{"error":{"code":"EVENT_FULL",...}}`. Confirmed count stays `1`.
  - Step 5: Draft creation succeeds (`201`), publish returns `409 Conflict` with `{"error":{"code":"EVENT_IN_PAST",...}}`; event remains `DRAFT`.

---

### UAT-03 — Forbidden Role, Cross-Ownership & Unauthenticated Access Control
- **Category:** Forbidden Role / Ownership Case (Mandatory Category 3)
- **Requirements / AC References:** `F-01` (`AC-106`, `AC-111`), `F-02` (`AC-204`, `AC-209`), `F-03` (`BR-06`, `AC-303`, `AC-304`), `F-04` (`AC-405`, `AC-407`), `F-05` (`BR-09`, `AC-504`, `AC-506`), `F-06` (`BR-07`, `AC-603`, `AC-604`)
- **Purpose:** Verify strict server-side authorization: anonymous callers get `401`, wrong roles get `403`, and cross-owner reads/actions return `404` without leaking protected state.
- **Roles:** Anonymous, `ORG-1`, `ORG-2`, `PART-1`, `PART-2`
- **Preconditions:** `ORG-1` owns a `DRAFT` event (`$DRAFT_ID`) and a `PUBLISHED` event (`$EVENT_ID` from `UAT-01` with `PART-1` registered with `$REG1_ID`).
- **Numbered User Actions:**
  1. Unauthenticated caller requests `GET /api/auth/me` and `GET /api/events` (no `Authorization` header / cookie).
  2. `PART-1` attempts organizer-only actions:
     - `POST /api/events` (create event)
     - `GET /api/events/mine`
     - `GET /api/events/$EVENT_ID/registrations`
  3. `ORG-1` attempts participant-only actions:
     - `POST /api/events/$EVENT_ID/registrations`
     - `GET /api/registrations`
  4. `PART-1` attempts to inspect `$DRAFT_ID` directly via `GET /api/events/$DRAFT_ID`.
  5. `ORG-2` attempts to publish `$DRAFT_ID` (`POST /api/events/$DRAFT_ID/publish`) and view `ORG-1`'s registrations (`GET /api/events/$EVENT_ID/registrations`).
  6. `PART-2` attempts to view `PART-1`'s registration (`GET /api/registrations/$REG1_ID`).
- **Expected Results:**
  - Step 1: `401 UNAUTHENTICATED` on both; zero user/event data leaked.
  - Step 2: `403 FORBIDDEN` on all 3 calls; no event created, no registrations exposed.
  - Step 3: `403 FORBIDDEN` on both calls.
  - Step 4: `404 NOT_FOUND` (draft is indistinguishable from non-existent event; title is NOT leaked).
  - Step 5: `404 NOT_FOUND` on both calls; `$DRAFT_ID` remains `DRAFT`, no participant emails leaked.
  - Step 6: `404 NOT_FOUND` (indistinguishable from unknown registration ID; no `eventTitle` leaked).

---

### UAT-04 — State, History, Session Invalidations & Persistence Across Revision/Restart
- **Category:** State / History / Persistence Case (Mandatory Category 4)
- **Requirements / AC References:** `F-01` (`AC-107`, `NFR-06`), `F-05` (`AC-501`, `AC-503`, `AC-508`), `NFR-04`, `NFR-07`
- **Purpose:** Verify registration history ordering & privacy, session invalidation upon logout, and data survival in Cloud SQL across container restarts.
- **Roles:** `PART-1`
- **Preconditions:** `PART-1` has at least one confirmed registration (`$REG1_ID`) from `UAT-01`.
- **Numbered User Actions:**
  1. `PART-1` lists their registrations (`GET /api/registrations`) and fetches details (`GET /api/registrations/$REG1_ID`).
  2. Inspect JSON keys returned in Step 1 (`id`, `eventId`, `eventTitle`, `eventStartsAt`, `status`, `createdAt`).
  3. Log out `PART-1`:
     ```bash
     curl -i -X POST "$BASE/api/auth/logout" -H "Authorization: Bearer $PART1_TOKEN"
     ```
  4. Reuse the logged-out `$PART1_TOKEN` on `GET /api/auth/me`.
  5. *(Product Team / UAT coordination)* Trigger or confirm a Cloud Run revision restart (as recorded in Lab 5 C-05 / revision update), then re-login as `PART-1` and call `GET /api/registrations/$REG1_ID`.
- **Expected Results:**
  - Step 1: `200 OK`, registrations ordered newest first, details match the stored registration.
  - Step 2: Response contains **zero** `email`, `passwordHash`, or `userId` fields.
  - Step 3: `204 No Content`.
  - Step 4: `401 UNAUTHENTICATED` (old token cannot be reused).
  - Step 5: `200 OK` — `$REG1_ID` and event metadata remain intact in Cloud SQL after restart.

---

### UAT-05 — Draft & Organizer Inventory Visibility Rules (`F-03`)
- **Category:** Additional Sprint 1 Acceptance Check
- **Requirements / AC References:** `F-03` (`AC-302`, `AC-305`, `AC-307`)
- **Purpose:** Verify `GET /api/events/mine` lists both `DRAFT` and `PUBLISHED` events owned by the organizer, while `GET /api/events` never includes `DRAFT` events.
- **Roles:** `ORG-1`, `PART-1`
- **Numbered User Actions:**
  1. `ORG-1` creates a draft `"UAT-05 Hidden Draft"` (without publishing).
  2. `ORG-1` calls `GET /api/events/mine` and `GET /api/events/$HIDDEN_DRAFT_ID`.
  3. `PART-1` calls `GET /api/events`.
- **Expected Results:**
  - Step 2: `"UAT-05 Hidden Draft"` appears in `/api/events/mine` with `status: "DRAFT"`, and returns `200 OK` on `/api/events/$HIDDEN_DRAFT_ID`.
  - Step 3: `"UAT-05 Hidden Draft"` does **NOT** appear in `/api/events`.

---

### UAT-06 — Input Validation & Uniform Safe Error Responses (`F-01`, `F-02`, `NFR-07`)
- **Category:** Additional Sprint 1 Acceptance Check
- **Requirements / AC References:** `F-01` (`AC-102`, `AC-103`, `AC-104`), `F-02` (`AC-202`, `AC-203`), `NFR-07`
- **Purpose:** Confirm invalid inputs and invalid credentials produce structured `{ error: { code, message } }` payloads without leaking stack traces or SQL errors, and unknown email matches wrong password (`INVALID_CREDENTIALS`).
- **Roles:** Anonymous, `ORG-1`
- **Numbered User Actions:**
  1. `POST /api/auth/login` with wrong password (`{"email":"organizer1@example.test","password":"wrong"}`) and with unknown email (`{"email":"nobody@example.test","password":"wrong"}`).
  2. `POST /api/events` as `ORG-1` with `capacity: 0`, `capacity: -5`, and empty `title: ""`.
- **Expected Results:**
  - Step 1: Both return identical `401 Unauthorized` with `{"error":{"code":"INVALID_CREDENTIALS","message":"Invalid email or password."}}` and zero cookies set.
  - Step 2: Each returns `400 Bad Request` with `{"error":{"code":"VALIDATION_ERROR",...}}`; zero events created; no stack trace or SQL details in response body.

---

## 3. Independent Partner Acceptance Record (Template for UAT Team)

To be completed by the **Partner UAT Team** after running `UAT-01`..`UAT-06` (and any re-tests):

| Field | Entry |
|---|---|
| **Partner Team Name & Section** | *(To be filled by UAT Team)* |
| **UAT Testers (Names & Student IDs)** | *(To be filled by UAT Team)* |
| **Tested Live URL** | `https://s1ef60410-4d7hbszvwq-as.a.run.app` |
| **Tested Commit / Revision** | Commit `d07291a` / Revision `s1ef60410-00003-wsn` |
| **UAT Execution Date(s)** | *(To be filled by UAT Team)* |
| **Final Sprint 1 Decision** | `[ ] Accepted` / `[ ] Accepted with minor limitations` / `[ ] Not Accepted` |
| **Conditions / Minor Limitations (if any)** | *(None / list agreed minor limitations)* |
