// Render scripts/og-card.html to assets/og.png at 1200x630.
// Needs playwright-core and a Chromium build; it is not a project dependency:
//   CHROME=/path/to/chromium node scripts/og-image.mjs
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
let chromium;
try {
  ({ chromium } = await import("playwright-core"));
} catch {
  console.error("playwright-core is not installed. Run it from a folder that has it, or open scripts/og-card.html at 1200x630 and screenshot it.");
  process.exit(1);
}
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(pathToFileURL(path.join(root, "scripts/og-card.html")).href);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(root, "assets/og.png") });
await browser.close();
console.log("wrote assets/og.png");
