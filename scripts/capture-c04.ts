import { chromium } from "playwright";
import * as path from "path";

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

  const url = "https://s1ef60410-4d7hbszvwq-as.a.run.app/";
  console.log("Navigating to live URL:", url);
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2000);

  const outLanding = path.resolve(__dirname, "../docs/evidence/screenshots/C-04-live-landing-page.png");
  await page.screenshot({ path: outLanding, fullPage: false });
  console.log("Landing page screenshot saved at:", outLanding);

  // Ready probe check
  await page.goto("https://s1ef60410-4d7hbszvwq-as.a.run.app/api/ready", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1000);
  const outReady = path.resolve(__dirname, "../docs/evidence/screenshots/C-04-live-ready-probe.png");
  await page.screenshot({ path: outReady, fullPage: false });
  console.log("Ready probe screenshot saved at:", outReady);

  await browser.close();
}

main().catch(err => {
  console.error("Capture failed:", err);
  process.exit(1);
});
