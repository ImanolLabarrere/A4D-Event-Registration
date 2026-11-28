import { chromium } from "playwright";
import * as path from "path";

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

  // 1. Ready probe after restart
  await page.goto("https://s1ef60410-4d7hbszvwq-as.a.run.app/api/ready", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1000);
  const outReady = path.resolve(__dirname, "../docs/evidence/screenshots/C-05-persistence-after-restart.png");
  await page.screenshot({ path: outReady, fullPage: false });
  console.log("Saved:", outReady);

  // 2. Categories data intact after restart
  await page.goto("https://s1ef60410-4d7hbszvwq-as.a.run.app/api/categories", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1000);
  const outCategories = path.resolve(__dirname, "../docs/evidence/screenshots/C-05-categories-persisted.png");
  await page.screenshot({ path: outCategories, fullPage: false });
  console.log("Saved:", outCategories);

  await browser.close();
}

main().catch(err => {
  console.error("Capture failed:", err);
  process.exit(1);
});
