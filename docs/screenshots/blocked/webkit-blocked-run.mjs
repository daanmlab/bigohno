// Live check on bigohno.dev in headless WebKit (iPhone 15). Run 1 blocks lib/relay.js, /relay/* and
// the PostHog hosts: the app must render and check an answer. Run 2 blocks nothing: events must
// reach PostHog through /relay with status 200. navigator.webdriver is hidden, or PostHog drops the
// events as a bot. On macOS 26 local WebKit hangs; run it in the Playwright Linux image:
// docker run --rm --ipc=host -v "$PWD":/w -w /w mcr.microsoft.com/playwright:v1.66.0-noble node webkit-blocked-run.mjs /w

import { webkit, devices } from "playwright";
const OUT = process.argv[2];
const BLOCK = /\/lib\/(relay|analytics)\.js|eu\.i\.posthog\.com|eu-assets\.i\.posthog\.com|\/relay\//;
async function run(blocked) {
  const browser = await webkit.launch();
  const ctx = await browser.newContext({ ...devices["iPhone 15"] });
  await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }));
  const page = await ctx.newPage();
  const aborted = [], captures = [], errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => { if (/\/relay\/|posthog\.com/.test(r.url())) captures.push(r.request().method() + " " + r.status() + " " + r.url().replace("https://bigohno.dev", "").slice(0, 60)); });
  if (blocked) await ctx.route(BLOCK, (r) => { aborted.push(r.request().url()); return r.abort("blockedbyclient"); });
  await page.goto("https://bigohno.dev/?t=" + Date.now(), { waitUntil: "load" });
  await page.waitForSelector('[data-q="time"] .choice', { timeout: 15000 });
  const h1 = await page.textContent("#main h1").catch(() => null);
  await page.click('[data-q="time"] .choice >> nth=0');
  await page.click('[data-q="space"] .choice >> nth=0');
  await page.click('[data-act="check"]');
  await page.waitForTimeout(1500);
  const after = (await page.textContent("#main")).replace(/\s+/g, " ").slice(0, 0);
  const verdict = await page.evaluate(() => !!document.querySelector('#main .diag, #main [data-act="continue"], #main .verdict'));
  if (blocked) await page.screenshot({ path: OUT + "/iphone-webkit-analytics-blocked.png", fullPage: false });
  if (!blocked) await page.waitForTimeout(12000);
  const ph = await page.evaluate(() => !!(window.posthog && window.posthog.__loaded));
  console.log(JSON.stringify({ blocked, h1, answerChecked: verdict, aborted: aborted.length, abortedUrls: [...new Set(aborted.map((u) => new URL(u).pathname))], posthogLoaded: ph, captureStatuses: captures, errors }));
  await browser.close();
}
const t = setTimeout(() => { console.log("TIMEOUT"); process.exit(2); }, 100000);
await run(true);
await run(false);
clearTimeout(t);
