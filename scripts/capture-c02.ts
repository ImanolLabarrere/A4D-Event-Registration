import { chromium } from "playwright";
import * as path from "path";

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 1100 } });
  
  const url = "https://github.com/ImanolLabarrere/A4D-Event-Registration/pull/45";
  console.log("Navigating to:", url);
  await page.goto(url, { waitUntil: "networkidle" });
  
  // Wait a few seconds for GitHub dynamic elements / check status box to settle
  await page.waitForTimeout(3000);
  
  // Scroll down towards the merge box
  await page.evaluate(() => {
    window.scrollBy(0, 500);
  });
  await page.waitForTimeout(1000);
  
  const outPath = path.resolve(__dirname, "../docs/evidence/screenshots/C-02-merge-gate-blocked.png");
  await page.screenshot({ path: outPath, fullPage: false });
  console.log("Screenshot saved at:", outPath);
  
  await browser.close();
}

main().catch(err => {
  console.error("Capture failed:", err);
  process.exit(1);
});
