import { chromium } from "playwright";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const mdPath = path.resolve(__dirname, "../docs/labs/lab-05/report.md");
  const pdfPath = path.resolve(__dirname, "../docs/labs/lab-05/lab5_sec1_A4D.pdf");
  const rootPdfPath = path.resolve(__dirname, "../lab5_sec1_A4D.pdf");

  let mdContent = fs.readFileSync(mdPath, "utf-8");

  // Replace relative screenshot paths with base64 data URIs for 100% reliable rendering
  const screenshotsDir = path.resolve(__dirname, "../docs/evidence/screenshots");
  mdContent = mdContent.replace(/\.\/evidence\/screenshots\/([a-zA-Z0-9_\-]+\.png)/g, (match, filename) => {
    const fullPath = path.join(screenshotsDir, filename);
    if (fs.existsSync(fullPath)) {
      const b64 = fs.readFileSync(fullPath).toString("base64");
      return `data:image/png;base64,${b64}`;
    }
    console.warn("Screenshot not found:", fullPath);
    return match;
  });

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Lab 5 Deliverable - Group A4D (Section 1)</title>
  <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/github-markdown-css/github-markdown.min.css">
  <style>
    @page {
      margin: 18mm 15mm 18mm 15mm;
      size: A4;
    }
    body {
      box-sizing: border-box;
      min-width: 200px;
      max-width: 980px;
      margin: 0 auto;
      padding: 15px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
    }
    .markdown-body {
      font-size: 13px;
      line-height: 1.55;
    }
    table {
      font-size: 11.5px;
      width: 100%;
      margin: 14px 0;
      border-collapse: collapse;
    }
    th, td {
      border: 1px solid #d0d7de;
      padding: 6px 10px;
    }
    th {
      background-color: #f6f8fa;
      font-weight: 600;
    }
    pre, code {
      font-size: 11px;
    }
    pre {
      background-color: #f6f8fa;
      padding: 10px;
      border-radius: 6px;
      border: 1px solid #d0d7de;
    }
    img {
      max-width: 100%;
      max-height: 480px;
      object-fit: contain;
      border-radius: 6px;
      border: 1px solid #d0d7de;
      margin: 10px auto;
      display: block;
      box-shadow: 0 4px 10px rgba(0,0,0,0.08);
    }
    em {
      font-size: 11px;
      color: #57606a;
      display: block;
      text-align: center;
      margin-bottom: 12px;
    }
    h1 { border-bottom: 2px solid #eaecef; padding-bottom: 0.3em; margin-top: 1.2em; font-size: 22px; }
    h2 { border-bottom: 1px solid #eaecef; padding-bottom: 0.25em; margin-top: 1.4em; font-size: 17px; page-break-after: avoid; }
    h3 { margin-top: 1.1em; font-size: 14.5px; page-break-after: avoid; }
    hr { height: 1px; background-color: #d0d7de; border: none; margin: 18px 0; }
  </style>
</head>
<body class="markdown-body">
  <div id="content"></div>
  <script>
    const markdown = ${JSON.stringify(mdContent)};
    document.getElementById('content').innerHTML = marked.parse(markdown);
  </script>
</body>
</html>`;

  console.log("Launching headless browser for Lab 5 PDF rendering...");
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(htmlContent, { waitUntil: "networkidle" });
  
  console.log("Rendering PDF with embedded screenshots...");
  await page.pdf({
    path: pdfPath,
    format: "A4",
    margin: { top: "18mm", bottom: "18mm", left: "15mm", right: "15mm" },
    printBackground: true,
  });

  // Also write to root for convenient submission
  fs.copyFileSync(pdfPath, rootPdfPath);

  await browser.close();
  console.log("PDF generated successfully at:");
  console.log(" -", pdfPath);
  console.log(" -", rootPdfPath);
}

main().catch((err) => {
  console.error("PDF generation failed:", err);
  process.exit(1);
});
