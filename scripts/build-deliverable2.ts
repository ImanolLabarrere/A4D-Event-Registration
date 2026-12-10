import { chromium } from "playwright";
import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const ROOT = path.resolve(__dirname, "..");

function readDoc(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf-8").trim();
}

function buildMarkdown(pageMap: Record<string, string>): string {
  const p = (key: string) => pageMap[key] || "TBD";

  const continuity = readDoc("docs/labs/deliverable-2/continuity-and-changes.md");
  const dod2 = readDoc("docs/sprints/sprint-2/dod.md");
  const f07 = readDoc("docs/sprints/sprint-2/F-07-cancel.md");
  const f08 = readDoc("docs/sprints/sprint-2/F-08-waitlist.md");
  const f09 = readDoc("docs/sprints/sprint-2/F-09-edit-event.md");
  const f10 = readDoc("docs/sprints/sprint-2/F-10-deadline.md");
  const f11 = readDoc("docs/sprints/sprint-3/F-11-checkin.md");
  const f12 = readDoc("docs/sprints/sprint-3/F-12-attendance-report.md");
  const srs = readDoc("docs/srs.md");
  const features = readDoc("docs/features.md");
  const systemSds = readDoc("docs/system-sds.md");
  const plan = readDoc("docs/sprints/plan.md");
  const traceability = readDoc("docs/traceability.md");

  return `# CPE 334 — Project Deliverable 2
## Sprint 2 Completion and Sprint 3 Working Progress

**Semester:** 1/2026 | **Due Date:** 29 November 2026 (Submitted: 10 December 2026) | **Weight:** 70 points (7% of course grade)

---

### Project & Submission Metadata

| Field | Value |
|---|---|
| **Team / Section** | Group A4D — Section 1 |
| **Student A** | Xavier Gobert — Student ID: \`69540460003\` (\`xgobert@et.esiea.fr\`, GitHub: \`hoshiiiix\`) |
| **Student B** | Imanol Labarrere — Student ID: \`69540460013\` (GitHub: \`ImanolLabarrere\`) |
| **Theme / Context** | Event Registration and Attendance (University Department Workshop & Event Registration System) |
| **Repository URL** | https://github.com/ImanolLabarrere/A4D-Event-Registration |
| **Submitted Candidate Commit (Code)** | \`3ab2bd9\` on \`main\` (PR #86 from \`staging\`) — Sprint 1 Baseline Tag: \`v0.1.0-sprint1\` (\`e4270ee\`) |
| **Deployed Cloud Run URL** | https://s1ef60410-4d7hbszvwq-as.a.run.app |
| **Deployed Cloud Run Service / Revision** | Service \`s1ef60410\` / Revision \`s1ef60410-00004-xvk\` (100% traffic) |
| **Artifact Registry Image Digest** | \`sha256:651b35ba08665aac9696885a7f79595723416c0bfbbf74b94282247108ba88c6\` |
| **Cloud Run Migration Execution** | \`s1ef60410-migrate-jpv9v\` (\`20261210082209_sprint2_waitlist_cancel_deadline_checkin\`) |
| **CI/CD Deploy Run** | GitHub Actions Run \`#48543134178\` (\`test-and-docker\` + \`deploy\` — **PASS**) |

---

### Contents & Page Navigation Table (70 Points Total)

| Rubric Part | Points | Contents & Engineering IDs Covered | PDF Pages |
|---|---:|---|---|
| **Part A** | **5** | Sprint 1 continuity (\`v0.1.0-sprint1\`, \`F-01\`..\`F-06\`), Change/Defect Register (\`CHG-01\`..\`05\`, \`DEF-01\`..\`02\`) | **${p("partA")}** |
| **Part B** | **25** | Sprint 2 contracts (\`DoD v2.0\`, \`F-07\`..\`F-10\`, \`AC-701..1007\`, \`TEST-701..1006\`), completion table, TDD RED/GREEN, PRs \`#69\`–\`#73\`, demos | **${p("partB")}** |
| **Part C** | **15** | Sprint 3 contracts (\`F-11\`, \`F-12\`), \`F-11\` TDD RED/GREEN & demo (\`AC-1101..1107\`), explicit remaining-work plan by 13 Dec | **${p("partC")}** |
| **Part D** | **10** | Updated SRS (\`v2.0\`), Feature Inventory (\`v2.0\`), System-Level SDS (\`v2.0\`), Three-Sprint Plan (\`v2.1\`), Complete Traceability Matrix (\`FR-01..12\`, \`BR-01..09\`, \`NFR-01..07\`) & coverage gaps | **${p("partD")}** |
| **Part E** | **15** | Integrated release candidate (\`3ab2bd9\`), automated test/regression/E2E outputs (150 Vitest + 4 E2E), 2 test excerpts, 2 Issue/PR chains, Cloud Run deploy & smoke checks, reproduction summary, 13 Dec finish plan | **${p("partE")}** |
| **Total** | **70** | Complete self-contained Deliverable 2 package | **1–${p("total")}** |

<div class="page-break"></div>

# Part A: Sprint 1 Continuity and Change Status
*(Rubric Part A — 5 points)*

${continuity}

### Live Continuity Verification Capture (Part A Evidence — Candidate \`3ab2bd9\`)
*Figure A.1 (${p("figA1")}):* Live Cloud Run \`s1ef60410-00004-xvk\` public/readiness/NFR-01 checks and Sprint 1 continuity journey (\`F-01\`..\`F-06\`) executed against candidate \`3ab2bd9\`.
![Figure A.1: Sprint 1 Continuity & Live Cloud Run Verification](./evidence/screenshots/D2-demo-continuity.png)

<div class="page-break"></div>

# Part B: Sprint 2 Contracts and Working Increment
*(Rubric Part B — 25 points)*

## B.1 Sprint 2 Engineering Contracts & Definition of Done (Authored Prior to Code in PR #69)

All Sprint 2 contracts (\`v1.0\`) and \`DoD v2.0\` were authored and reviewed on branch \`spec/sprint2-and-sprint3-contracts\` (PR #69, merged \`37df938\` on \`2026-12-10T11:14:00Z\`) **before** any implementation commit.

### B.1.1 Product Definition of Done — Sprint 2 (v2.0)
${dod2}

---

### B.1.2 Engineering Contract F-07: Cancel a Registration
${f07}

---

### B.1.3 Engineering Contract F-08: Waiting List and Auto-Promotion
${f08}

---

### B.1.4 Engineering Contract F-09: Edit an Event
${f09}

---

### B.1.5 Engineering Contract F-10: Registration Deadline
${f10}

---

## B.2 Sprint 2 Feature Completion Table

| Feature | Linked AC | Implementation Files & PR | Executed Verification | Result | Accepted Release |
|---|---|---|---|---|---|
| **F-07** Cancel registration | \`AC-701\`..\`AC-708\` | \`src/server/registrations/rules.ts\` (\`decideCancel\`), \`src/server/registrations/my.ts\` (\`POST /api/registrations/:id/cancel\`) — **PR #72** (\`b7f2f30\`, merged \`ef5d780\`) | \`tests/unit/cancel-unit.test.ts\` (\`TEST-701\`), \`tests/integration/cancel.test.ts\` (\`TEST-702..708\`), \`E2E-04\` | **PASS** (10 Vitest + E2E) | \`staging\` (\`99d2bb7\`), \`main\` (\`3ab2bd9\`) |
| **F-08** 20% Waiting list & FIFO promotion | \`AC-801\`..\`AC-808\` | \`src/server/registrations/rules.ts\` (\`computeWaitlistCapacity\`, \`decideWaitlist\`), \`src/server/registrations/router.ts\` (\`POST /:id/waitlist\`), \`my.ts\` (FIFO inside \`SELECT ... FOR UPDATE\`), \`events/router.ts\` — **PR #73** (\`3a9c5ae\`, merged \`99d2bb7\`) | \`tests/unit/waitlist-unit.test.ts\` (\`TEST-801\`), \`tests/integration/waitlist.test.ts\` (\`TEST-802..807\` incl. 20-client concurrency), \`REG-03\` | **PASS** (8 Vitest + regression) | \`staging\` (\`99d2bb7\`), \`main\` (\`3ab2bd9\`) |
| **F-09** Edit event (\`Q-01\`) | \`AC-901\`..\`AC-908\` | \`src/server/events/rules.ts\` (\`updateEventSchema\`, \`canReduceCapacity\`), \`src/server/events/manage.ts\` (\`PATCH /:id\`) — **PR #71** (\`d96144c\`, merged \`49bbfaf\`) | \`tests/unit/event-edit-deadline-unit.test.ts\` (\`TEST-901\`), \`tests/integration/events-edit-deadline.test.ts\` (\`TEST-902..906\`), \`E2E-04\` | **PASS** (Vitest + E2E) | \`staging\` (\`49bbfaf\`), \`main\` (\`3ab2bd9\`) |
| **F-10** Registration deadline | \`AC-1001\`..\`AC-1007\` | \`src/server/events/rules.ts\` (\`isDeadlineValid\`), \`src/server/events/manage.ts\`, \`src/server/registrations/rules.ts\` & \`router.ts\` (\`409 REGISTRATION_CLOSED\`) — **PR #71** (\`d96144c\`, merged \`49bbfaf\`) | \`tests/unit/event-edit-deadline-unit.test.ts\` (\`TEST-1001\`), \`tests/integration/events-edit-deadline.test.ts\` (\`TEST-1002..1006\`), \`REG-03\`, \`E2E-04\` | **PASS** (Vitest + E2E) | \`staging\` (\`49bbfaf\`), \`main\` (\`3ab2bd9\`) |
| **Schema Migration** | \`R-02\` | \`src/server/db/schema.prisma\`, \`20261210082209_sprint2_waitlist_cancel_deadline_checkin/migration.sql\` — **PR #70** (\`b042a67\`, merged \`55a5bed\`) | Local Docker PostgreSQL, CI \`test-and-docker\`, Cloud SQL job \`s1ef60410-migrate-jpv9v\` | **PASS** | \`staging\` (\`55a5bed\`), \`main\` (\`3ab2bd9\`) |

---

## B.3 Sprint 2 Program Demonstrations & TDD Evidence

### Demo B.1 — Sprint 2 Cancellation & 20% Waiting List FIFO Auto-Promotion (\`F-07\` + \`F-08\`)
- **Feature / AC IDs:** \`F-07\` (\`AC-701\`, \`AC-705\`), \`F-08\` (\`AC-803\`, \`AC-806\`), \`BR-03\`, \`BR-08\`
- **Roles:** \`ORG-1\` (\`organizer1@example.test\`), \`PART-1\`, \`PART-2\`, \`PART-3\`
- **Starting Conditions:** Published event with \`capacity: 5\` (max waitlist \`floor(5 * 0.2) = 1\`) and 5 \`CONFIRMED\` registrations (full capacity).
- **Brief Steps & Expected vs. Actual Results:**
  1. \`PART-3\` calls \`POST /api/events/:id/registrations\` -> Expected \`409 EVENT_FULL\`; Actual: **\`409 EVENT_FULL\`**.
  2. \`PART-3\` calls \`POST /api/events/:id/waitlist\` -> Expected \`201 WAITLISTED\`; Actual: **\`201 Created\`** (\`status: "WAITLISTED"\`).
  3. \`GET /api/events/:id\` -> Actual: \`confirmedCount: 5, waitlistedCount: 1, waitlistCapacity: 1, remainingWaitlistPlaces: 0\`.
  4. \`PART-1\` cancels confirmed registration via \`POST /api/registrations/:regId/cancel\` -> Expected \`200 CANCELLED\` and atomic FIFO promotion of \`PART-3\`; Actual: **\`200 OK\`**, \`promotedRegistrationId\` equals \`PART-3\`'s registration ID.
  5. \`PART-3\` retrieves \`GET /api/registrations/:wlId\` -> Actual: **\`200 OK\`** with **\`status: "CONFIRMED"\`** persisted in PostgreSQL.
  6. \`PART-1\` attempts re-registration (\`BR-03\` / \`D-01\`) -> Expected \`409 ALREADY_REGISTERED\`; Actual: **\`409 ALREADY_REGISTERED\`**.
- **Tested Version:** Release Candidate commit \`3ab2bd9\`.

![Figure B.1: Sprint 2 Waitlist, Cancel & FIFO Promotion Demo](./evidence/screenshots/D2-demo-sprint2-waitlist.png)

### Demo B.2 — Sprint 2 Event Editing (\`Q-01\`), Deadline (\`F-10\`) & Backend Access Protection
- **Feature / AC IDs:** \`F-09\` (\`AC-903\`, \`AC-906\`, \`AC-907\`), \`F-10\` (\`AC-1004\`), \`BR-07\`, \`R-01\`
- **Roles:** \`ORG-1\`, \`ORG-2\`, \`PART-1\`, \`PART-2\`
- **Brief Steps & Expected vs. Actual Results:**
  1. \`ORG-1\` tries reducing \`capacity\` to \`4\` on an event with \`5\` confirmed registrations (\`Q-01\`) -> Expected \`409 CAPACITY_BELOW_CONFIRMED\`; Actual: **\`409 CAPACITY_BELOW_CONFIRMED\`**.
  2. \`PART-1\` attempts \`PATCH /api/events/:id\` -> Expected \`403 FORBIDDEN\`; Actual: **\`403 FORBIDDEN\`**.
  3. \`ORG-2\` (non-owner) attempts \`PATCH /api/events/:id\` -> Expected \`404 NOT_FOUND\`; Actual: **\`404 NOT_FOUND\`** (zero existence leak).
  4. \`ORG-1\` sets \`registrationDeadline\` to 1 hour ago (\`200 OK\`); \`PART-2\` calls \`POST /api/events/:id/registrations\` -> Expected \`409 REGISTRATION_CLOSED\`; Actual: **\`409 REGISTRATION_CLOSED\`**.
- **Tested Version:** Release Candidate commit \`3ab2bd9\`.

![Figure B.2: Sprint 2 Edit Q-01, Deadline & Backend Protection Demo](./evidence/screenshots/D2-demo-sprint2-edit-security.png)

### Sprint 2 & Sprint 3 TDD Red-to-Green Progression
Every feature (\`F-07\`..\`F-11\`) followed strict TDD: failing unit/integration tests were committed and captured (**RED** in \`docs/evidence/F-07..F-11-red.txt\`) before implementing production code (**GREEN** in \`docs/evidence/F-07..F-11-green.txt\`).

![Figure B.3: TDD Red-to-Green Evidence for F-07..F-11](./evidence/screenshots/D2-tdd-sprint2-3.png)

<div class="page-break"></div>

# Part C: Sprint 3 Contracts and Working Progress
*(Rubric Part C — 15 points)*

## C.1 Complete Sprint 3 Feature Contracts (\`F-11\` and \`F-12\`)

### C.1.1 Engineering Contract F-11: Participant Check-in (Implemented & Verified in Deliverable 2)
${f11}

---

### C.1.2 Engineering Contract F-12: Attendance Report (Planned — Remaining Sprint 3 Scope)
${f12}

---

## C.2 Sprint 3 Working Progress Demonstration (\`F-11\` Check-in)

- **Feature / AC IDs:** \`F-11\` (\`AC-1101\`, \`AC-1102\`, \`AC-1103\`, \`AC-1105\`, \`AC-1106\`, \`AC-1107\`)
- **TDD Commits & PR:** RED \`5ceea67\` (\`F-11-red.txt\`: 10/10 failing) -> GREEN \`ea846ee\` (\`F-11-green.txt\`: 10/10 passing), reviewed by \`@ImanolLabarrere\` in **PR #84** (merged \`8e066f3\`).
- **Execution Steps & Actual Results (Commit \`3ab2bd9\`):**
  1. \`ORG-1\` calls \`POST /api/events/:id/registrations/:regId/check-in\` for promoted \`CONFIRMED\` participant \`PART-3\` -> **\`200 OK\`**, \`checkedInAt\` ISO timestamp persisted in PostgreSQL, participant object exposes only \`{ id, email }\`.
  2. \`ORG-1\` repeats check-in on same registration -> **\`409 ALREADY_CHECKED_IN\`**.
  3. \`ORG-1\` attempts check-in on \`CANCELLED\` registration (\`PART-1\`) -> **\`409 NOT_CONFIRMED\`**.
  4. \`PART-2\` calls check-in endpoint -> **\`403 FORBIDDEN\`**.
  5. \`ORG-2\` (non-owner) calls check-in on \`ORG-1\`'s event -> **\`404 NOT_FOUND\`**.

![Figure C.1: Sprint 3 Participant Check-in (F-11) Program Demonstration](./evidence/screenshots/D2-demo-sprint3-checkin.png)

---

## C.3 Explicit Remaining-Work Plan (Completion by 13 December 2026)

| Feature or defect | Current status | Remaining action | Owner and target |
|---|---|---|---|
| **F-12** Attendance Report (\`FR-12\`, \`BR-07\`, \`NFR-01\`, \`NFR-07\`) | Contract & STS specified (\`docs/sprints/sprint-3/F-12-attendance-report.md\`); **0/5 AC implemented, 0/5 tests executed** (commit \`3ab2bd9\`) | Implement \`computeAttendanceSummary\` & \`GET /api/events/:id/attendance\`; execute TDD RED -> GREEN (\`TEST-1201..1205\` for \`AC-1201..1205\`); add to regression suite; teammate PR review & merge | Xavier Gobert (\`@hoshiiiix\`) & Imanol Labarrere (\`@ImanolLabarrere\`); **2026-12-12** |
| **DEF-01** Interactive Frontend UI Screens | Backend REST API & HTML landing probe complete; \`F-01\`..\`F-11\` verified via Vitest + Playwright API E2E on \`3ab2bd9\` | Finalize Sprint 3 UI / final walkthrough and verify end-to-end user flows if required for final video | Both students; **2026-12-13** |
| **DEF-02** Prisma \`P2024\` Pool Timeout Error Mapping | Low-priority review note from PR #20; current tests pass within 10s timeout on \`3ab2bd9\` | Map Prisma \`P2024\` timeout to \`503 SERVICE_UNAVAILABLE\` in global Express error handler | Xavier Gobert (\`@hoshiiiix\`); **2026-12-12** |
| **Sprint 3 Final UAT, Video & Release** | Sprint 1 UAT plan ready (\`docs/labs/lab-06/uat-plan.md\`); candidate \`3ab2bd9\` deployed on Cloud Run | Re-run full UAT across \`F-01\`..\`F-12\`, deploy final \`v1.0.0\` release on Cloud Run, record final demonstration video, submit Deliverable 3 | Both students; **2026-12-13** |

<div class="page-break"></div>

# Part D: Updated Requirements and Test Traceability
*(Rubric Part D — 10 points)*

## D.1 Updated Software Requirements Specification (SRS v2.0)
${srs}

---

## D.2 Updated Feature Inventory (v2.0)
${features}

---

## D.3 Updated System-Level SDS (v2.0)
${systemSds}

---

## D.4 Updated Three-Sprint Plan (v2.1)
${plan}

---

## D.5 Complete Requirements-to-Test Traceability Matrix & Coverage Gaps (v2.0)
${traceability}

<div class="page-break"></div>

# Part E: Integrated Release Candidate and Verification
*(Rubric Part E — 15 points)*

## E.1 Build, Automated Test, Regression & E2E Outputs (Commit \`3ab2bd9\`)

All automated checks ran without skipped or weakened assertions on commit \`3ab2bd9\` (identical to \`main\` code & tests):

| Verification Command | Scope | Passing | Failing | Skipped | Evidence File |
|---|---|---:|---:|---:|---|
| \`npm test\` (\`vitest run\`) | Unit + DB Integration + Concurrency + Cross-feature Regression (\`F-01\`..\`F-11\`, \`REG-01..03\`) | **150** (21 files) | **0** | **0** | \`docs/evidence/test-run-final.txt\` |
| \`npx playwright test --reporter=list\` | E2E API Journeys (\`E2E-01\`..\`E2E-04\`) | **4** (4 specs) | **0** | **0** | \`docs/evidence/e2e.txt\` |
| \`bash deploy/tests/test_*.sh\` + \`unittest test_smoke.py\` | Deploy/release script stubs & smoke test unit checks | **100%** (3 Python + shell stubs) | **0** | **0** | CI \`test-and-docker\` |
| \`docker restart a4d-local-db && npx tsx scripts/nfr-04-verify.ts\` | \`NFR-04\` Persistence across PostgreSQL restart | \`users=7, events=12, regs=15\` (delta 0) | **0** | **0** | \`docs/evidence/nfr-04-restart-persistence.txt\` |
| \`git ls-files \\| grep '\\.env'\` | \`NFR-05\` Zero secrets in Git | Placeholders only | **0** | **0** | \`docs/evidence/nfr-05-no-env-committed.txt\` |

![Figure E.1: Full Vitest (21 files / 150 tests), Playwright E2E (4 passed) & NFR-04 Verification](./evidence/screenshots/D2-tests-summary.png)

---

## E.2 Selected Automated Test Code Excerpts

### Excerpt 1: Domain & Cross-Feature Business Rule (\`TEST-805\` — Atomic FIFO Waitlist Promotion on Cancel)
*File:* \`tests/integration/waitlist.test.ts\` (lines 122–149)  
*Purpose:* Verifies that cancelling a \`CONFIRMED\` registration (\`F-07\`) inside a \`SELECT ... FOR UPDATE\` transaction atomically promotes the earliest \`WAITLISTED\` participant (\`F-08\` / \`BR-04\` / \`D-13\`) while leaving later waitlisted users queued.

\`\`\`typescript
  it("TEST-805 / AC-806: cancelling a CONFIRMED registration promotes earliest WAITLISTED (FIFO)", async () => {
    const ev = await insertEvent({ capacity: 10 });
    const fillers = await makeParticipants(9);
    await prisma.registration.createMany({
      data: fillers.map((u) => ({ eventId: ev.id, userId: u.id, status: "CONFIRMED" as const })),
    });

    const p1Reg = await request(app).post(\`/api/events/\${ev.id}/registrations\`).set("Cookie", part1.cookie);
    expect(p1Reg.status).toBe(201);

    const p2Wl = await request(app).post(\`/api/events/\${ev.id}/waitlist\`).set("Cookie", part2.cookie);
    expect(p2Wl.status).toBe(201);
    const p3Wl = await request(app).post(\`/api/events/\${ev.id}/waitlist\`).set("Cookie", part3.cookie);
    expect(p3Wl.status).toBe(201);

    const cancelRes = await request(app)
      .post(\`/api/registrations/\${p1Reg.body.id}/cancel\`)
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
\`\`\`
*Execution Result:* **PASS** (verified in \`tests/integration/waitlist.test.ts\` and cross-feature \`REG-03\` in \`tests/integration/regression-sprint2.test.ts\`).

### Excerpt 2: Access & Ownership Restriction (\`TEST-1106\` & \`TEST-1107\` — Check-in Authorization)
*File:* \`tests/integration/checkin.test.ts\` (lines 152–202)  
*Purpose:* Verifies \`BR-07\` ownership hiding (identical \`404 NOT_FOUND\` for non-owner organizer, mismatched \`regId\`, unknown UUID, malformed ID with zero email leak) and \`R-01\` / \`NFR-01\` role enforcement (\`403 FORBIDDEN\` for participant, \`401 UNAUTHENTICATED\` for anonymous).

\`\`\`typescript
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
      .post(\`/api/events/\${ev1.id}/registrations/\${reg1.id}/check-in\`)
      .set("Cookie", org2.cookie);
    const mismatchedReg = await request(app)
      .post(\`/api/events/\${ev1.id}/registrations/\${reg2.id}/check-in\`)
      .set("Cookie", org1.cookie);
    const unknownEvent = await request(app)
      .post(\`/api/events/00000000-0000-0000-0000-000000000000/registrations/\${reg1.id}/check-in\`)
      .set("Cookie", org1.cookie);
    const unknownReg = await request(app)
      .post(\`/api/events/\${ev1.id}/registrations/00000000-0000-0000-0000-000000000000/check-in\`)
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
      .post(\`/api/events/\${ev.id}/registrations/\${reg.id}/check-in\`)
      .set("Cookie", part1.cookie);
    expect(partRes.status).toBe(403);
    expect(partRes.body.error.code).toBe("FORBIDDEN");

    const anonRes = await request(app).post(\`/api/events/\${ev.id}/registrations/\${reg.id}/check-in\`);
    expect(anonRes.status).toBe(401);
    expect(anonRes.body.error.code).toBe("UNAUTHENTICATED");
  });
\`\`\`
*Execution Result:* **PASS** (10/10 in \`F-11-green.txt\` and 150/150 in \`test-run-final.txt\`).

---

## E.3 Selected Issue / Pull Request / Release Chains

### Chain 1: Issue #63 -> PR #73 (\`F-08\` Waiting List & FIFO Auto-Promotion) -> PR #86 (\`main\`)
- **Branch:** \`feat/sprint2-waitlist\` -> \`staging\` (then \`staging\` -> \`main\`)
- **Author:** Imanol Labarrere (\`@ImanolLabarrere\`) | **Reviewer & Merger:** Xavier Gobert (\`@hoshiiiix\`)
- **Timeline & Review:**
  - \`2026-12-10T15:44:35+07:00\`: Commit \`3a9c5ae\` implements \`F-08\` in TDD (\`F-08-red.txt\` -> \`F-08-green.txt\`, 20-request concurrency test \`TEST-806\`).
  - \`2026-12-10T11:17:52Z\`: Reviewed and approved by \`@hoshiiiix\` (\`"18/18 test pass"\`) and merged into \`staging\` as \`99d2bb7\`.
  - \`2026-12-10T12:12:13Z\`: Promoted to \`main\` in Release **PR #86** (\`3ab2bd9\`) and deployed to Cloud Run revision \`s1ef60410-00004-xvk\`.

### Chain 2: Issue #64 -> PR #84 (\`F-11\` Sprint 3 Participant Check-in) -> PR #86 (\`main\`)
- **Branch:** \`feat/sprint3-checkin\` -> \`staging\` (then \`staging\` -> \`main\`)
- **Author:** Xavier Gobert (\`@hoshiiiix\`) | **Reviewer & Merger:** Imanol Labarrere (\`@ImanolLabarrere\`)
- **Timeline & Review:**
  - \`5ceea67\`: RED commit adding failing \`TEST-1101..1107\` (\`F-11-red.txt\`).
  - \`ea846ee\`: GREEN commit implementing \`canCheckIn\` and \`POST /api/events/:id/registrations/:regId/check-in\` (\`F-11-green.txt\`).
  - CI \`test-and-docker\` run \`#48538453235\` passed; reviewed and approved by \`@ImanolLabarrere\` (\`"I approve, all good"\`), merged into \`staging\` as \`8e066f3\` (\`2026-12-10T11:55:11Z\`), then released to \`main\` in **PR #86** (\`3ab2bd9\`).

---

## E.4 GCP Cloud Run Deployment & Post-Deploy Verification (\`s1ef60410\`)

1. **CI/CD Workflow:** GitHub Actions \`Deploy to Google Cloud\` run \`#48543134178\` triggered on merge of **PR #86** (\`3ab2bd9\`) into \`main\`:
   - \`test / test-and-docker\`: Applied migrations \`20261105125305_init\` & \`20261210082209_sprint2_waitlist_cancel_deadline_checkin\`, seeded DB, passed **21 files / 150 Vitest tests** in \`13.91s\`, built production Docker image.
   - \`deploy\`: Built and pushed \`asia-southeast1-docker.pkg.dev/cpe-se-course-2026/s1ef60410/s1ef60410:3ab2bd970295ae7daeb6d3ebb451a9540d8b6d0c\` (digest \`sha256:651b35ba08665aac9696885a7f79595723416c0bfbbf74b94282247108ba88c6\`), ran Cloud Run migration job \`s1ef60410-migrate-jpv9v\`, and deployed Cloud Run revision **\`s1ef60410-00004-xvk\`** serving 100% traffic.
2. **Post-Deploy Live Smoke & Public Endpoint Checks:**
   - \`python3 deploy/smoke_test.py https://s1ef60410-4d7hbszvwq-as.a.run.app\`: \`PASS /api/health\`, \`PASS /api/ready\`, \`PASS /\`, \`PASS /api/categories\`.
   - Live unauthenticated \`NFR-01\` probes on \`s1ef60410-00004-xvk\`: \`GET /api/events\`, \`POST .../waitlist\`, and \`POST .../check-in\` all returned \`401 UNAUTHENTICATED\`.

![Figure E.2: GitHub Actions Deploy #48543134178 & Reviewed PR Chain](./evidence/screenshots/D2-ci-deploy-run.png)

![Figure E.3: Live Cloud Run Landing Page (Revision s1ef60410-00004-xvk)](./evidence/screenshots/D2-cloudrun-landing.png)

![Figure E.4: Live Cloud Run /api/ready Confirming Cloud SQL Persistence](./evidence/screenshots/D2-cloudrun-ready.png)

---

## E.5 Reproduction & Safe Setup Summary (Zero Secrets)

- **Dependencies:** Node.js \`22.12+\`, Docker & Docker Compose (PostgreSQL 16), \`npm ci\`.
- **Environment Variable Names & Safe Examples (\`.env.example\`):**
  - \`PORT=3000\`
  - \`NODE_ENV=development\`
  - \`DATABASE_URL=postgresql://a4d:change-me@localhost:5433/a4d?schema=public\`
  - \`DATABASE_URL_TEST=postgresql://a4d:change-me@localhost:5433/a4d_test?schema=public\`
  - \`SESSION_TTL_HOURS=8\`
  - \`SEED_PASSWORD=change-me-demo\`
  - \`FORCE_SEED=false\`
- **Local Build, Migration, Seed & Test Commands (verified in [README.md](https://github.com/ImanolLabarrere/A4D-Event-Registration/blob/main/README.md)):**
  \`\`\`bash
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
  \`\`\`
- **Cloud Run Deployment Procedure:** Automated via [\`.github/workflows/deploy.yml\`](https://github.com/ImanolLabarrere/A4D-Event-Registration/blob/main/.github/workflows/deploy.yml) using keyless GCP Workload Identity Federation (\`WIF_PROVIDER\`, \`WIF_SERVICE_ACCOUNT\`), Secret Manager (\`s1ef60410-database-url\`, \`s1ef60410-admin-password\`), Cloud Run Job \`s1ef60410-migrate\`, and \`deploy/smoke_test.py\`.
- **Synthetic Test Accounts (passwords stored only in Secret Manager / local \`.env\`):** \`organizer1@example.test\`, \`organizer2@example.test\`, \`participant1@example.test\`, \`participant2@example.test\`, \`participant3@example.test\`.

---

## E.6 Release Readiness Review, 13 December Plan, Team Contributions & AI Declaration

### Readiness Review
The Release Candidate on \`main\` (\`3ab2bd9\`) is **ready for Deliverable 2 checkpoint**:
- **Sprint 1 continuity:** 100% preserved and verified.
- **Sprint 2 increment (\`F-07\`..\`F-10\`):** 100% implemented, TDD-verified, PR-reviewed, and deployed with SQL migration.
- **Sprint 3 progress (\`F-11\`, \`F-12\`):** \`F-11\` implemented & tested (10/10 Vitest + \`REG-03\` + \`E2E-04\`); \`F-12\` fully specified and tracked honestly as remaining Sprint 3 work.

### Dated Plan to Complete Product by 13 December 2026
| Date | Milestone | Owner |
|---|---|---|
| **2026-12-11** | Implement \`F-12\` Attendance Report (\`computeAttendanceSummary\` + \`GET /api/events/:id/attendance\`) in TDD (\`TEST-1201..1205\`) & fix \`DEF-02\` (\`P2024\` -> \`503\`) | Xavier Gobert (\`@hoshiiiix\`) |
| **2026-12-12** | Cross-feature regression across \`F-01\`..\`F-12\`, PR reviews, release to \`main\` & Cloud Run redeploy | Both students |
| **2026-12-13** | Final UAT re-tests, final demonstration video recording, tag \`v1.0.0\`, and final Deliverable 3 submission | Both students |

### Team Contributions (Deliverable 2)
| Area | Student A — Xavier Gobert (\`69540460003\`) | Student B — Imanol Labarrere (\`69540460013\`) |
|---|---|---|
| **Specifications & Traceability** | Updated \`docs/traceability.md\` (\`v2.0\`), \`docs/sprints/plan.md\` (\`v2.1\`), \`continuity-and-changes.md\` | Resolved \`Q-01\`, authored \`F-07\`..\`F-12\` contracts, \`DoD v2.0\`, SRS/Features/SDS \`v2.0\`, Lab 6 UAT plan |
| **Implementation & Migration** | Implemented \`F-11\` Check-in (\`canCheckIn\`, \`POST .../check-in\`) in TDD | Authored Sprint 2/3 Prisma migration, implemented \`F-07\`, \`F-08\`, \`F-09\`, \`F-10\` in TDD |
| **Testing & Verification** | Authored \`TEST-1101..1107\`, \`REG-01..03\`, \`E2E-04\`, \`verify-candidate.ts\`, live Cloud Run checks | Authored \`TEST-701..1006\` (incl. \`TEST-806\` 20-client concurrency) |
| **Code Review & Release** | Reviewed/merged PR #69–#73; opened PR #84, #85, #86; generated screenshots & Deliverable 2 PDF | Reviewed/merged PR #84, #85, #86; configured WIF & Cloud Run pipeline |

### AI-Use Declaration
- **AI Tool Used:** Google Antigravity (Gemini & Claude coding agents).
- **Scope:** Assisted with TDD test scaffolding, TypeScript type refinements, verification script generation, screenshot automation, and Markdown/PDF compilation.
- **Human Verification:** All requirements, contracts, business rule precedence, concurrency locking, PR reviews, Cloud Run deployment verification, and test executions were reviewed and verified directly by Xavier Gobert and Imanol Labarrere.

---
*End of CPE 334 Project Deliverable 2 — Group A4D.*
`;
}

async function renderPdf(mdContent: string, outPdfPath: string) {
  const screenshotsDir = path.join(ROOT, "docs/evidence/screenshots");
  const embeddedMd = mdContent.replace(
    /\.\/evidence\/screenshots\/([a-zA-Z0-9_\-]+\.png)/g,
    (match, filename) => {
      const fullPath = path.join(screenshotsDir, filename);
      if (fs.existsSync(fullPath)) {
        const b64 = fs.readFileSync(fullPath).toString("base64");
        return `data:image/png;base64,${b64}`;
      }
      return match;
    },
  );

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>CPE 334 Deliverable 2 — Group A4D</title>
  <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/github-markdown-css/github-markdown.min.css">
  <style>
    @page {
      margin: 18mm 14mm 18mm 14mm;
      size: A4;
    }
    body {
      box-sizing: border-box;
      width: 100%;
      margin: 0;
      padding: 6px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
    }
    .markdown-body {
      font-size: 12.2px;
      line-height: 1.48;
    }
    .markdown-body table {
      display: table;
      font-size: 9.6px;
      width: 100%;
      max-width: 100%;
      table-layout: auto;
      border-collapse: collapse;
      page-break-inside: auto;
    }
    .markdown-body th {
      word-break: normal;
      overflow-wrap: normal;
      vertical-align: top;
      padding: 4px 5px;
    }
    .markdown-body td {
      overflow-wrap: break-word;
      word-break: normal;
      vertical-align: top;
      padding: 4px 5px;
    }
    .markdown-body td code, .markdown-body th code, .markdown-body td a {
      overflow-wrap: anywhere;
      word-break: break-word;
      white-space: normal;
      font-size: 8.9px;
    }
    tr {
      page-break-inside: avoid;
      page-break-after: auto;
    }
    pre, code {
      font-size: 10.2px;
    }
    pre {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      word-break: break-word;
      page-break-inside: avoid;
    }
    img {
      max-width: 100%;
      border-radius: 6px;
      border: 1px solid #d0d7de;
      margin: 10px 0;
      box-shadow: 0 3px 10px rgba(0,0,0,0.08);
      page-break-inside: avoid;
    }
    h1 {
      border-bottom: 2px solid #d0d7de;
      padding-bottom: 0.3em;
      margin-top: 1.4em;
      page-break-after: avoid;
    }
    h2, h3 {
      border-bottom: 1px solid #eaecef;
      padding-bottom: 0.2em;
      margin-top: 1.2em;
      page-break-after: avoid;
    }
    .page-break {
      page-break-before: always;
    }
  </style>
</head>
<body class="markdown-body">
  <div id="content"></div>
  <script>
    const markdown = ${JSON.stringify(embeddedMd)};
    document.getElementById('content').innerHTML = marked.parse(markdown);
  </script>
</body>
</html>`;

  const candidateBin = "/home/xavier/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
  const browser = await chromium.launch(
    fs.existsSync(candidateBin) ? { executablePath: candidateBin } : {},
  );
  const page = await browser.newPage();
  await page.setContent(htmlContent, { waitUntil: "networkidle" });
  await page.pdf({
    path: outPdfPath,
    format: "A4",
    margin: { top: "18mm", bottom: "18mm", left: "14mm", right: "14mm" },
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: "<div></div>",
    footerTemplate:
      '<div style="font-size:9px;color:#57606a;width:100%;text-align:center;font-family:sans-serif;">CPE 334 Project Deliverable 2 — Group A4D (Gobert &amp; Labarrere) | Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',
  });
  await browser.close();
}

function findPageRanges(pdfPath: string): Record<string, string> {
  const txt = execSync(`pdftotext "${pdfPath}" -`, { encoding: "utf-8", maxBuffer: 20 * 1024 * 1024 });
  const pages = txt.split("\f");
  if (pages.length > 0 && pages[pages.length - 1].trim() === "") pages.pop();
  const total = pages.length;

  const findPage = (needle: string, minIndex = 1): number => {
    for (let i = minIndex; i < pages.length; i++) {
      const normalized = pages[i].replace(/\s+/g, " ");
      if (normalized.includes(needle)) return i + 1;
    }
    return 1;
  };

  const pA = findPage("Rubric Part A");
  const pB = findPage("Rubric Part B");
  const pC = findPage("Rubric Part C");
  const pD = findPage("Rubric Part D");
  const pE = findPage("Rubric Part E");
  const figA1 = findPage("Figure A.1", pA - 1);

  return {
    partA: `p. ${pA}–${pB - 1}`,
    partB: `p. ${pB}–${pC - 1}`,
    partC: `p. ${pC}–${pD - 1}`,
    partD: `p. ${pD}–${pE - 1}`,
    partE: `p. ${pE}–${total}`,
    figA1: `p. ${figA1}`,
    total: String(total),
  };
}

async function main() {
  const mdPath = path.join(ROOT, "docs/deliverable-sprint-2.md");
  const pdfPath = path.join(ROOT, "docs/FinalProject-Sprint-2_GOBERT_LABARRERE.pdf");
  const tmpPdfPath = "/tmp/d2-pass1.pdf";

  console.log("Pass 1: rendering temporary PDF to compute exact page numbers...");
  const pass1Md = buildMarkdown({});
  fs.writeFileSync(mdPath, pass1Md, "utf-8");
  await renderPdf(pass1Md, tmpPdfPath);

  const pageMap = findPageRanges(tmpPdfPath);
  console.log("Detected page map:", pageMap);

  console.log("Pass 2: writing final Markdown and rendering final PDF...");
  const finalMd = buildMarkdown(pageMap);
  fs.writeFileSync(mdPath, finalMd, "utf-8");
  await renderPdf(finalMd, pdfPath);

  const verifyMap = findPageRanges(pdfPath);
  console.log("Final PDF page verification:", verifyMap);
  console.log("Generated:", mdPath);
  console.log("Generated:", pdfPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
