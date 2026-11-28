import { chromium } from "playwright";
import * as path from "path";

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 1100 } });
  
  // 1. Capture PR #44 with passing checks
  const prUrl = "https://github.com/ImanolLabarrere/A4D-Event-Registration/pull/44";
  console.log("Navigating to:", prUrl);
  await page.goto(prUrl, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(4000);
  await page.evaluate(() => window.scrollBy(0, 450));
  await page.waitForTimeout(1000);
  const outPr = path.resolve(__dirname, "../docs/evidence/screenshots/C-01-pr-passing-checks.png");
  await page.screenshot({ path: outPr, fullPage: false });
  console.log("Saved:", outPr);

  // 2. Capture Actions run details
  const runUrl = "https://github.com/ImanolLabarrere/A4D-Event-Registration/actions/runs/44687694164";
  console.log("Navigating to:", runUrl);
  await page.goto(runUrl, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(4000);
  const outRun = path.resolve(__dirname, "../docs/evidence/screenshots/C-01-ci-run-success.png");
  await page.screenshot({ path: outRun, fullPage: false });
  console.log("Saved:", outRun);

  await browser.close();
}

main().catch(err => {
  console.error("Capture failed:", err);
  process.exit(1);
});
