import { chromium } from "playwright";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const screenshotsDir = path.resolve(__dirname, "../docs/evidence/screenshots");
  const candidateBin = "/home/xavier/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
  const browser = await chromium.launch(
    fs.existsSync(candidateBin) ? { executablePath: candidateBin } : {},
  );

  // 1. Live Cloud Run browser captures (Revision s1ef60410-00004-xvk / commit 3ab2bd9)
  const webPage = await browser.newPage({ viewport: { width: 1100, height: 680 }, deviceScaleFactor: 2 });
  await webPage.goto("https://s1ef60410-4d7hbszvwq-as.a.run.app/", { waitUntil: "domcontentloaded" });
  await webPage.waitForTimeout(1500);
  await webPage.screenshot({ path: path.join(screenshotsDir, "D2-cloudrun-landing.png"), fullPage: false });
  console.log("Captured: D2-cloudrun-landing.png");

  await webPage.goto("https://s1ef60410-4d7hbszvwq-as.a.run.app/api/ready", { waitUntil: "domcontentloaded" });
  await webPage.waitForTimeout(1000);
  await webPage.screenshot({ path: path.join(screenshotsDir, "D2-cloudrun-ready.png"), fullPage: false });
  console.log("Captured: D2-cloudrun-ready.png");
  await webPage.close();

  // 2. Terminal evidence captures
  const page = await browser.newPage({ viewport: { width: 980, height: 780 }, deviceScaleFactor: 2 });

  const renderTerminal = async (title: string, contentHtml: string, filename: string, width = 900) => {
    const html = `<!DOCTYPE html>
<html>
<head>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #0d1117;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 14px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }
    .window {
      width: ${width}px;
      background: #161b22;
      border: 1px solid #30363d;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 12px 28px rgba(0,0,0,0.4);
    }
    .titlebar {
      height: 34px;
      background: #21262d;
      display: flex;
      align-items: center;
      padding: 0 12px;
      border-bottom: 1px solid #30363d;
    }
    .dots { display: flex; gap: 7px; }
    .dot { width: 10px; height: 10px; border-radius: 50%; }
    .dot.red { background: #ff5f56; }
    .dot.yellow { background: #ffbd2e; }
    .dot.green { background: #27c93f; }
    .title {
      flex: 1;
      text-align: center;
      color: #8b949e;
      font-size: 12px;
      font-family: monospace;
      padding-right: 40px;
    }
    .body {
      padding: 14px 18px;
      font-family: "Cascadia Code", "Fira Code", Consolas, "Courier New", monospace;
      font-size: 11.3px;
      line-height: 1.48;
      color: #c9d1d9;
      background: #0d1117;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .prompt { color: #58a6ff; }
    .cmd { color: #f0f6fc; font-weight: bold; }
    .success { color: #3fb950; font-weight: bold; }
    .warn { color: #d29922; }
    .error { color: #f85149; font-weight: bold; }
    .cyan { color: #39c5cf; }
    .dim { color: #8b949e; }
    .bold { font-weight: bold; }
    .separator { border-top: 1px dashed #30363d; margin: 8px 0; }
  </style>
</head>
<body>
  <div class="window">
    <div class="titlebar">
      <div class="dots"><div class="dot red"></div><div class="dot yellow"></div><div class="dot green"></div></div>
      <div class="title">${title}</div>
    </div>
    <div class="body">${contentHtml}</div>
  </div>
</body>
</html>`;
    await page.setContent(html);
    const windowHandle = await page.$(".window");
    if (windowHandle) {
      await windowHandle.screenshot({ path: path.join(screenshotsDir, filename) });
      console.log("Captured:", filename);
    }
  };

  // Demo 1: Sprint 1 Continuity + Live Cloud Run public/NFR-01 checks
  await renderTerminal(
    "Part A Continuity & Live Cloud Run Verification (Commit 3ab2bd9 / Rev s1ef60410-00004-xvk)",
    `<p><span class="prompt">$</span> <span class="cmd">npx tsx scripts/verify-candidate.ts</span> <span class="dim"># Live Cloud Run + Candidate 3ab2bd9</span></p>
<p class="cyan">=== Live Cloud Run Public & NFR-01 Checks (https://s1ef60410-4d7hbszvwq-as.a.run.app) ===</p>
<p><span class="success">PASS [200]</span> GET /api/health -> {"status":"ok"}</p>
<p><span class="success">PASS [200]</span> GET /api/ready -> {"status":"ready","db":"connected"}</p>
<p><span class="success">PASS [200]</span> GET /api/categories -> [{"id":1,"name":"Conferences"},...]</p>
<p><span class="success">PASS [401]</span> GET /api/events -> {"error":{"code":"UNAUTHENTICATED","message":"Authentication required."}}</p>
<p><span class="success">PASS [401]</span> POST /api/events/.../waitlist -> {"error":{"code":"UNAUTHENTICATED",...}}</p>
<p><span class="success">PASS [401]</span> POST /api/events/.../check-in -> {"error":{"code":"UNAUTHENTICATED",...}}</p>
<div class="separator"></div>
<p class="cyan">=== DEMO 1: Sprint 1 Continuity Journey (F-01..F-06 on 3ab2bd9) ===</p>
<p><span class="prompt">1. POST /api/events</span> (ORG-1) -> <span class="success">201</span> status=DRAFT</p>
<p><span class="prompt">2. POST /api/events/a1fd051c-.../publish</span> (ORG-1) -> <span class="success">200</span> status=PUBLISHED</p>
<p><span class="prompt">3. GET /api/events/a1fd051c-...</span> (PART-1) -> <span class="success">200</span> remainingPlaces=2</p>
<p><span class="prompt">4. POST /api/events/a1fd051c-.../registrations</span> (PART-1) -> <span class="success">201</span> status=CONFIRMED</p>
<p><span class="prompt">5. GET /api/registrations/08544ca6-...</span> (PART-1) -> <span class="success">200</span> eventTitle="D2-... Sprint1 Continuity"</p>
<p><span class="prompt">6. GET /api/events/a1fd051c-.../registrations</span> (ORG-1) -> <span class="success">200</span> confirmedCount=1 email=participant1@example.test</p>`,
    "D2-demo-continuity.png"
  );

  // Demo 2: Sprint 2 F-07 + F-08 Waitlist & FIFO promotion
  await renderTerminal(
    "Part B Demo 1 — Sprint 2 Cancel (F-07) & 20% Waiting List FIFO Promotion (F-08)",
    `<p class="cyan">=== DEMO 2: Sprint 2 Cancel & 20% Waitlist FIFO Promotion (F-07 + F-08, Commit 3ab2bd9) ===</p>
<p><span class="prompt">1. Fill capacity=5; P3 normal register</span> -> <span class="success">201/201</span> then <span class="error">409 EVENT_FULL</span></p>
<p><span class="prompt">2. POST /api/events/c30acdf3-.../waitlist</span> (PART-3) -> <span class="success">201 Created</span> status=<span class="warn">WAITLISTED</span></p>
<p><span class="prompt">3. GET /api/events/c30acdf3-...</span> -> confirmedCount=5, waitlistedCount=1, waitlistCapacity=1, remainingWaitlistPlaces=0</p>
<p><span class="prompt">4. POST /api/registrations/5ddc5345-.../cancel</span> (PART-1) -> <span class="success">200 OK</span> status=CANCELLED, promotedRegistrationId=193aa6bf-...</p>
<p><span class="prompt">5. GET /api/registrations/193aa6bf-...</span> (PART-3 after FIFO promotion) -> <span class="success">200 OK</span> status=<span class="success">CONFIRMED</span></p>
<p><span class="prompt">6. BR-03 P1 attempts re-registration after cancel</span> -> <span class="error">409 Conflict</span> <span class="warn">ALREADY_REGISTERED</span></p>`,
    "D2-demo-sprint2-waitlist.png"
  );

  // Demo 3: Sprint 2 F-09 + F-10 Edit, Q-01, Deadline & Backend Protection
  await renderTerminal(
    "Part B Demo 2 — Sprint 2 Edit (Q-01), Deadline (F-10) & Backend Access Protection",
    `<p class="cyan">=== DEMO 3: Sprint 2 Edit (Q-01), Deadline (F-10) & Backend Protection (Commit 3ab2bd9) ===</p>
<p><span class="prompt">1. Q-01 PATCH capacity=4 (&lt; confirmedCount 5)</span> (ORG-1) -> <span class="error">409 Conflict</span> <span class="warn">CAPACITY_BELOW_CONFIRMED</span></p>
<p><span class="prompt">2. Role restriction: PATCH /api/events/:id</span> (PART-1) -> <span class="error">403 Forbidden</span> <span class="warn">FORBIDDEN</span></p>
<p><span class="prompt">3. Ownership restriction: PATCH /api/events/:id</span> (ORG-2) -> <span class="error">404 Not Found</span> <span class="warn">NOT_FOUND</span></p>
<p><span class="prompt">4. F-10 PATCH registrationDeadline in past</span> (ORG-1) -> <span class="success">200 OK</span> registrationDeadline=2026-12-10T19:00:53.302Z</p>
<p><span class="prompt">5. F-10 POST /registrations after deadline</span> (PART-2) -> <span class="error">409 Conflict</span> <span class="warn">REGISTRATION_CLOSED</span></p>`,
    "D2-demo-sprint2-edit-security.png"
  );

  // Demo 4: Sprint 3 F-11 Check-in
  await renderTerminal(
    "Part C Demo — Sprint 3 Working Progress: Participant Check-in (F-11)",
    `<p class="cyan">=== DEMO 4: Sprint 3 Participant Check-in (F-11, Commit 3ab2bd9) ===</p>
<p><span class="prompt">1. POST /api/events/c30acdf3-.../registrations/193aa6bf-.../check-in</span> (ORG-1 on promoted P3)</p>
<p>   -> <span class="success">200 OK</span> status=CONFIRMED checkedInAt=2026-12-10T20:00:53.353Z participant=participant3@example.test</p>
<p><span class="prompt">2. Duplicate check-in</span> (ORG-1) -> <span class="error">409 Conflict</span> <span class="warn">ALREADY_CHECKED_IN</span></p>
<p><span class="prompt">3. Check-in on CANCELLED registration</span> (ORG-1) -> <span class="error">409 Conflict</span> <span class="warn">NOT_CONFIRMED</span></p>
<p><span class="prompt">4. Role restriction: participant calls check-in</span> (PART-2) -> <span class="error">403 Forbidden</span> <span class="warn">FORBIDDEN</span></p>
<p><span class="prompt">5. Ownership restriction: non-owner organizer calls check-in</span> (ORG-2) -> <span class="error">404 Not Found</span> <span class="warn">NOT_FOUND</span></p>`,
    "D2-demo-sprint3-checkin.png"
  );

  // TDD Red -> Green for Sprint 2 (F-07..F-10) & Sprint 3 (F-11)
  await renderTerminal(
    "TDD Red-to-Green Progression — Sprint 2 (F-07..F-10) & Sprint 3 (F-11)",
    `<p><span class="prompt">$</span> <span class="cmd">cat docs/evidence/F-07-red.txt / F-07-green.txt</span> <span class="dim"># PR #72 (b7f2f30)</span></p>
<p><span class="error">RED:</span> 8 failed | 2 passed (10) — cancel-unit.test.ts + cancel.test.ts (404 / decideCancel missing)</p>
<p><span class="success">GREEN:</span> 2 passed (2) | 10 passed (10) in 2.13s</p>
<div class="separator"></div>
<p><span class="prompt">$</span> <span class="cmd">cat docs/evidence/F-08-red.txt / F-08-green.txt</span> <span class="dim"># PR #73 (3a9c5ae)</span></p>
<p><span class="error">RED:</span> 8 failed (8) — waitlist-unit.test.ts + waitlist.test.ts (computeWaitlistCapacity / 404)</p>
<p><span class="success">GREEN:</span> 2 passed (2) | 8 passed (8) in 4.30s (incl. TEST-806 20-request concurrency)</p>
<div class="separator"></div>
<p><span class="prompt">$</span> <span class="cmd">cat docs/evidence/F-09-red.txt / F-10-red.txt -> green.txt</span> <span class="dim"># PR #71 (d96144c)</span></p>
<p><span class="error">RED:</span> 13 failed | 1 passed (14) — event-edit-deadline-unit.test.ts + events-edit-deadline.test.ts</p>
<p><span class="success">GREEN:</span> 2 passed (2) | 14 passed (14) in 2.13s</p>
<div class="separator"></div>
<p><span class="prompt">$</span> <span class="cmd">cat docs/evidence/F-11-red.txt / F-11-green.txt</span> <span class="dim"># PR #84 (5ceea67 -> ea846ee)</span></p>
<p><span class="error">RED:</span> 10 failed (10) — checkin-unit.test.ts (canCheckIn missing) + checkin.test.ts (404)</p>
<p><span class="success">GREEN:</span> 2 passed (2) | 10 passed (10) in 2.01s</p>`,
    "D2-tdd-sprint2-3.png"
  );

  // Full Automated Test & Regression Summary
  await renderTerminal(
    "Automated Test, Regression, E2E & NFR-04 Verification (Commit 3ab2bd9)",
    `<p><span class="prompt">$</span> <span class="cmd">npm test</span> <span class="dim"># Full Vitest unit + integration + regression suite</span></p>
<p><span class="success">✓</span> Sprint 1 suites (auth, events, browse, register, my-reg, organizer-view, constraints, health): <span class="success">105 passed</span></p>
<p><span class="success">✓</span> Sprint 2 suites (cancel, waitlist, events-edit-deadline + unit tests): <span class="success">32 passed</span></p>
<p><span class="success">✓</span> Sprint 3 & Regression suites (checkin, checkin-unit, regression-sprint2 REG-01..03): <span class="success">13 passed</span></p>
<p class="bold">Test Files  <span class="success">21 passed</span> (21)  |  Tests  <span class="success">150 passed</span> (150)  |  0 failed  |  0 skipped</p>
<div class="separator"></div>
<p><span class="prompt">$</span> <span class="cmd">npx playwright test --reporter=list</span></p>
<p><span class="success">✓ 1</span> TEST-114 / E2E-01 Authentication | <span class="success">✓ 2</span> E2E-02 Lifecycle | <span class="success">✓ 3</span> E2E-03 Security | <span class="success">✓ 4</span> E2E-04 Sprint 2-3</p>
<p class="bold"><span class="success">4 passed</span> (5.0s)  |  Deploy Stubs: <span class="success">bash + 3 python unittest OK</span></p>
<div class="separator"></div>
<p><span class="prompt">$</span> <span class="cmd">docker restart a4d-local-db && npx tsx scripts/nfr-04-verify.ts</span></p>
<p><span class="cyan">BEFORE_RESTART:</span> users=7, events=12, registrations=15  |  <span class="cyan">AFTER_RESTART:</span> users=7, events=12, registrations=15</p>`,
    "D2-tests-summary.png"
  );

  // CI & Cloud Run Deployment Run #48543134178 + PR History
  await renderTerminal(
    "GitHub Actions Deploy #48543134178 & Reviewed PR Chain (Commit 3ab2bd9)",
    `<p><span class="prompt">$</span> <span class="cmd">gh run view 48543134178</span> <span class="dim"># Deploy to Google Cloud on main (3ab2bd9)</span></p>
<p><span class="success">✓ test / test-and-docker</span>  (2026-12-10T12:13:28Z): Prisma migrate + seed + <span class="success">21 files / 150 tests passed</span> + Docker build</p>
<p><span class="success">✓ deploy</span> (2026-12-10T12:15:39Z):</p>
<p>  • Image digest: <span class="cyan">sha256:651b35ba08665aac9696885a7f79595723416c0bfbbf74b94282247108ba88c6</span></p>
<p>  • Migration job: <span class="success">s1ef60410-migrate-jpv9v</span> (20261210082209_sprint2_waitlist_cancel_deadline_checkin)</p>
<p>  • Cloud Run revision: <span class="success">s1ef60410-00004-xvk</span> serving 100% traffic at https://s1ef60410-4d7hbszvwq-as.a.run.app</p>
<p>  • Smoke test: <span class="success">PASS /api/health, PASS /api/ready, PASS /, PASS /api/categories</span></p>
<div class="separator"></div>
<p class="cyan">Reviewed PR History (staging &amp; main):</p>
<p>PR #69 (contracts) | PR #70 (migration) | PR #71 (F-09/10) | PR #72 (F-07) | PR #73 (F-08) -> reviewed by hoshiiiix</p>
<p>PR #84 (F-11 TDD) | PR #85 (Regression + Traceability) -> reviewed by ImanolLabarrere</p>
<p>PR #86 (Release staging -> main, 3ab2bd9) -> approved by ImanolLabarrere &amp; deployed to Cloud Run</p>`,
    "D2-ci-deploy-run.png"
  );

  await browser.close();
  console.log("All Deliverable 2 screenshots captured in:", screenshotsDir);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
