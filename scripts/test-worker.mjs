// End-to-end test of the bigohno Worker under `wrangler dev`, with GitHub mocked.
// It starts a fake GitHub (token exchange and /user), runs the Worker against a throwaway local
// D1, and walks sign-in, the progress API, the result page and its og image.
// Run: node scripts/build-dist.mjs && node scripts/test-worker.mjs
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 8799;
const BASE = `http://127.0.0.1:${PORT}`;
const state = fs.mkdtempSync(path.join(os.tmpdir(), "bigohno-test-"));
const wrangler = ["-y", "wrangler@4"];

// ---- fake GitHub ----
const USER = { id: 4242, login: "Test-User", avatar_url: "https://avatars.githubusercontent.com/u/9919?v=4" };
const gh = http.createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    res.setHeader("Content-Type", "application/json");
    if (req.method === "POST" && req.url === "/login/oauth/access_token") {
      const p = new URLSearchParams(body);
      const ok = p.get("code") === "good" && p.get("client_id") === "test-id" && p.get("client_secret") === "test-secret";
      return res.end(JSON.stringify(ok ? { access_token: "tok", token_type: "bearer", scope: "" } : { error: "bad_verification_code" }));
    }
    if (req.url === "/user" && req.headers.authorization === "Bearer tok") return res.end(JSON.stringify(USER));
    res.statusCode = 404;
    res.end("{}");
  });
});
await new Promise((ok) => gh.listen(0, "127.0.0.1", ok));
const GH = `http://127.0.0.1:${gh.address().port}`;

// ---- the Worker ----
execFileSync("npx", [...wrangler, "d1", "migrations", "apply", "bigohno", "--local", "--persist-to", state], { cwd: root, stdio: "ignore" });
const vars = { GITHUB_CLIENT_ID: "test-id", GITHUB_CLIENT_SECRET: "test-secret", SESSION_SECRET: "test-session-secret", GITHUB_OAUTH_URL: GH, GITHUB_API_URL: GH };
const dev = spawn("npx", [...wrangler, "dev", "--port", String(PORT), "--ip", "127.0.0.1", "--persist-to", state, ...Object.entries(vars).flatMap(([k, v]) => ["--var", `${k}:${v}`])], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
let log = "";
dev.stdout.on("data", (d) => (log += d));
dev.stderr.on("data", (d) => (log += d));
const stop = () => { dev.kill("SIGTERM"); gh.close(); fs.rmSync(state, { recursive: true, force: true }); };

for (let i = 0; ; i++) {
  try { await fetch(BASE + "/"); break; } catch { /* not up yet */ }
  if (i > 120) { console.log(log); stop(); throw new Error("wrangler dev did not start"); }
  await new Promise((ok) => setTimeout(ok, 500));
}

// ---- checks ----
let failed = 0;
const check = (name, ok, detail = "") => { console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok || !detail ? "" : `: ${detail}`}`); if (!ok) failed++; };
const get = (p, init = {}) => fetch(BASE + p, { redirect: "manual", ...init });
const cookieFrom = (res, name) => (res.headers.getSetCookie().find((c) => c.startsWith(name + "=")) || "").split(";")[0];

try {
  let r = await get("/");
  check("the trainer still serves", r.status === 200 && (await r.text()).includes("complexity"));
  r = await get("/rewrite");
  check("/rewrite serves the app", r.status === 200 && (await r.text()).includes('<script type="module" src="app.js">'));
  r = await get("/rewrite/two-sum");
  check("/rewrite/<id> serves the app", r.status === 200 && (await r.text()).includes("app.js"));
  r = await get("/p/subsets/");
  check("/p/<id>/ is the app with that problem's preview", r.status === 200 && (await r.text()).includes('og:url" content="https://bigohno.dev/p/subsets/"'));
  r = await get("/theory");
  const theory = await r.text();
  check("/theory serves the theory page", r.status === 200 && theory.includes('og:url" content="https://bigohno.dev/theory"') && theory.includes('id="traps"'));
  check("/theory has the nav link marked current and the account corner", /href="\/theory"[^>]*aria-current="page"/.test(theory) && theory.includes('id="account"'));
  check("/theory says no rung", !/rung/i.test(theory));
  r = await get("/theory/");
  check("/theory/ goes to /theory", r.status >= 300 && r.status < 400 && new URL(r.headers.get("Location"), BASE).pathname === "/theory", `${r.status} ${r.headers.get("Location")}`);
  r = await get("/theory.html");
  check("/theory.html goes to /theory", r.status >= 300 && r.status < 400 && new URL(r.headers.get("Location"), BASE).pathname === "/theory", `${r.status} ${r.headers.get("Location")}`);
  r = await get("/");
  check("the app nav links to /theory", (await r.text()).includes('href="/theory"'));
  r = await get("/no/such/page");
  check("an unknown path is a 404", r.status === 404);
  r = await get("/app.js");
  check("static files still serve", r.status === 200 && /javascript/.test(r.headers.get("Content-Type")));
  // ---- search: robots, sitemap, canonical, noindex, prerender ----
  r = await get("/robots.txt");
  const robots = await r.text();
  check("robots.txt allows the site, keeps out /api/ and /auth/, names the sitemap", r.status === 200 && /User-agent: \*/.test(robots) && robots.includes("Disallow: /api/") && robots.includes("Disallow: /auth/") && !/Disallow: \/\s*$/m.test(robots) && robots.includes("Sitemap: https://bigohno.dev/sitemap.xml"));
  r = await get("/sitemap.xml");
  const sitemap = await r.text();
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const { guess: guessIds } = await import("../problems/index.js");
  check("sitemap.xml lists /, /theory and every problem page", r.status === 200 && /xml/.test(r.headers.get("Content-Type")) && locs.includes("https://bigohno.dev/") && locs.includes("https://bigohno.dev/theory") && guessIds.every((id) => locs.includes(`https://bigohno.dev/p/${id}/`)), locs.join(" "));
  check("sitemap.xml leaves out /u/, /rewrite and /api/", !locs.some((u) => /\/(u|rewrite|api|auth)\b/.test(new URL(u).pathname)));
  for (const u of locs) {
    r = await get(new URL(u).pathname);
    const page = await r.text();
    const canon = page.match(/<link rel="canonical" href="([^"]+)">/);
    const title = (page.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
    const desc = (page.match(/<meta name="description" content="([^"]*)">/) || [])[1] || "";
    check(`${u}: 200, canonical to itself, indexable`, r.status === 200 && canon && canon[1] === u && !/name="robots"[^>]*noindex/.test(page) && !r.headers.get("X-Robots-Tag"), `${r.status} ${canon && canon[1]}`);
    check(`${u}: title under 60, description under 155, one h1`, title.length > 10 && title.length <= 60 && desc.length > 50 && desc.length <= 155 && (page.match(/<h1[\s>]/g) || []).length === 1, `${title.length} ${desc.length}`);
    check(`${u}: JSON-LD parses`, [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].every((m) => { try { JSON.parse(m[1]); return true; } catch { return false; } }) && page.includes("application/ld+json"));
    check(`${u}: says no rung`, !/rung/i.test(page.replace(/<script[\s\S]*?<\/script>/g, "")));
  }
  r = await get("/");
  const home = await r.text();
  check("/ is not an empty shell: the opener's title and code are in the HTML", /<h1 class="title" id="problem-title"><b>Recursive sum with slices<\/b>/.test(home) && home.includes("nums.slice(1)") && home.includes('"@type":"WebApplication"') && home.includes('"@type":"WebSite"'));
  r = await get("/p/binary-search/");
  const prob = await r.text();
  check("/p/<id>/ has the problem's code and title in the HTML", prob.includes("<b>Binary search</b> · easy") && prob.includes("search(sorted, target)"));
  check("/p/<id>/ has the answer behind a reveal, the quiz data and links", /<details>\s*<summary>[^<]+<\/summary>\s*<p class="p-classes">time <b>O\(log n\)<\/b> · space <b>O\(1\)<\/b>/.test(prob) && prob.includes('"@type":"Quiz"') && prob.includes('href="/theory#o-log-n"') && prob.includes('rel="next"'));
  check("/theory has class anchors, practice links and the FAQ data", theory.includes('id="o-n-log-n"') && theory.includes('href="/p/merge-sort/"') && theory.includes('"@type":"FAQPage"') && theory.includes('"@type":"TechArticle"'));
  r = await get("/rewrite");
  check("/rewrite points its canonical at /", (await r.text()).includes('<link rel="canonical" href="https://bigohno.dev/">'));
  r = await get("/no/such/page");
  check("a 404 page is noindex", r.status === 404 && r.headers.get("X-Robots-Tag") === "noindex" && (await r.text()).includes('name="robots" content="noindex"'));
  r = await get("/assets/fonts/geist-mono-latin.woff2");
  check("fonts carry a long cache", r.status === 200 && /max-age=31536000/.test(r.headers.get("Cache-Control")));
  r = await get("/app.js");
  check("code revalidates on every load", r.status === 200 && !/max-age=[1-9]/.test(r.headers.get("Cache-Control") || ""), r.headers.get("Cache-Control"));

  r = await get("/api/me");
  check("signed out: /api/me is 401 JSON", r.status === 401 && (await r.json()).login === null);

  r = await get("/auth/login?o=hit&h=3");
  const loc = new URL(r.headers.get("Location") || "http://x/");
  const oauth = cookieFrom(r, "oauth");
  check("login redirects to GitHub authorize", r.status === 302 && loc.pathname === "/login/oauth/authorize" && loc.searchParams.get("client_id") === "test-id");
  check("login asks for no scope", !loc.searchParams.has("scope"));
  check("login sets an HttpOnly state cookie", /HttpOnly/.test(r.headers.get("Set-Cookie")) && oauth.length > 10);
  const st = loc.searchParams.get("state");

  r = await get(`/auth/callback?code=good&state=wrong`, { headers: { Cookie: oauth } });
  check("callback refuses a wrong state", r.status === 400);
  r = await get(`/auth/callback?code=good&state=${st}`);
  check("callback refuses a missing state cookie", r.status === 400);
  r = await get(`/auth/callback?code=bad&state=${st}`, { headers: { Cookie: oauth } });
  check("callback reports a failed token exchange", r.status === 502);

  r = await get(`/auth/callback?code=good&state=${st}`, { headers: { Cookie: oauth } });
  const sess = cookieFrom(r, "sess");
  check("callback signs in and goes to the result page", r.status === 302 && r.headers.get("Location") === "/u/Test-User" && sess.length > 10, `${r.status} ${r.headers.get("Location")}`);
  check("session cookie is HttpOnly, Secure, SameSite=Lax", r.headers.getSetCookie().some((c) => c.startsWith("sess=") && /HttpOnly/.test(c) && /Secure/.test(c) && /SameSite=Lax/.test(c)));

  r = await get("/api/me", { headers: { Cookie: sess } });
  let me = await r.json();
  check("progress from the sign-in is saved", me.login === "Test-User" && me.opener === "hit" && me.height === 3, JSON.stringify(me));

  const forged = sess.replace(/.$/, (c) => (c === "A" ? "B" : "A"));
  r = await get("/api/me", { headers: { Cookie: forged } });
  check("a forged session is refused", r.status === 401);

  const post = (body, headers = {}) => get("/api/progress", { method: "POST", headers: { Cookie: sess, Origin: BASE, "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
  r = await post({ opener: "hit", height: 8 });
  check("height above the top is refused", r.status === 422);
  r = await post({ opener: "maybe", height: 2 });
  check("an unknown opener result is refused", r.status === 422);
  r = await post({ opener: "hit", height: 2.5 });
  check("a fractional height is refused", r.status === 422);
  r = await post({ opener: "hit", height: 4 }, { Origin: "https://evil.example" });
  check("a cross-origin post is refused", r.status === 403);
  r = await post({ opener: "miss", height: 5 });
  me = await r.json();
  check("height goes up; the first opener result stays", me.opener === "hit" && me.height === 5, JSON.stringify(me));
  r = await post({ opener: "hit", height: 1 });
  me = await r.json();
  check("height never goes down", me.height === 5, JSON.stringify(me));

  r = await get("/u/test-user");
  check("/u/<login> in other case redirects to the login's spelling", r.status === 301 && r.headers.get("Location").endsWith("/u/Test-User"));
  r = await get("/u/Test-User");
  const html = await r.text();
  check("result page is public", r.status === 200);
  check("result page has og and twitter tags", /property="og:image" content="https:\/\/bigohno\.dev\/u\/Test-User\/og\.png\?v=\d+"/.test(html) && html.includes('name="twitter:card" content="summary_large_image"'));
  check("result page shows the verdict and the bar", html.includes("named both costs") && html.includes('role="progressbar"'));
  check("result page says no rung and prints no level count", !/rung/i.test(html) && !/\b\d+\s*(of|\/)\s*7\b/.test(html));
  check("result page is noindex", /<meta name="robots" content="noindex, follow">/.test(html) && r.headers.get("X-Robots-Tag") === "noindex");
  check("result page has the account corner", html.includes('id="account"') && html.includes("/lib/account.js"));
  r = await get("/lib/account.js");
  check("the account corner script is served", r.status === 200 && (await r.text()).includes("/auth/logout"));
  r = await get("/lib/account.js");
  check("the account corner links the author's site", (await r.text()).includes('href="https://daanbalm.com" rel="author"'));
  r = await get("/");
  check("the app has the account corner", (await r.text()).includes('id="account"'));

  r = await get("/u/Test-User/og.png");
  const png = new Uint8Array(await r.arrayBuffer());
  check("og image is a PNG", r.status === 200 && r.headers.get("Content-Type") === "image/png" && png[1] === 0x50 && png[2] === 0x4e && png[3] === 0x47);
  if (process.env.OG_OUT) fs.writeFileSync(process.env.OG_OUT, png);

  // The PostHog proxy (worker/relay.js). These checks reach PostHog's EU hosts over the network.
  r = await get("/relay/static/array.js");
  check("/relay/static/* serves the PostHog library", r.status === 200 && /javascript/.test(r.headers.get("Content-Type") || "") && (await r.text()).includes("posthog"));
  r = await get("/relay/i/v0/e/", {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: "sess=should-not-leave" },
    body: JSON.stringify({ api_key: "phc_mAnUKkNbMJAxzsLRKKhDc5iSzAynD9yQeG7qKGwNzvJf", event: "worker_test", distinct_id: "worker-test", properties: { $process_person_profile: false } }),
  });
  check("/relay/* forwards a capture to PostHog", r.status === 200, `${r.status} ${await r.clone().text()}`);
  check("the proxy passes no cookie back", !r.headers.get("Set-Cookie"));
  r = await get("/lib/relay.js");
  check("the event module is served under a neutral name", r.status === 200 && (await r.text()).includes("/relay"));
  r = await get("/lib/analytics.js");
  check("no file named analytics.js is served", r.status === 404);
  r = await get("/");
  const app = await get("/app.js").then((x) => x.text());
  check("app.js has no static import of an optional module", !/^import .*(relay|account)\.js/m.test(app) && app.includes('import("./lib/relay.js")'));

  r = await get("/u/nobody-here");
  check("an unknown login is a 404 page", r.status === 404);
  r = await get("/u/bad..name");
  check("an invalid login is a 404 page", r.status === 404);

  r = await get("/auth/logout", { method: "POST", headers: { Cookie: sess } });
  check("logout clears the session", r.status === 303 && /sess=;/.test(r.headers.get("Set-Cookie")) && /Max-Age=0/.test(r.headers.get("Set-Cookie")));

  // ---- daily counts ----
  const { daily, DAILY_START } = await import("../problems/index.js");
  const today = Math.floor(Date.now() / 864e5) - Date.parse(DAILY_START + "T00:00:00Z") / 864e5 + 1;
  const todayId = daily[(today - 1) % daily.length];
  const postDaily = (body, headers = {}) => get("/api/daily", { method: "POST", headers: { Origin: BASE, "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
  // A visitor: a token from GET /daily and a client address. Wrangler dev passes CF-Connecting-IP through.
  const visit = async (ip) => {
    const page = await get("/daily");
    return { ip, tok: cookieFrom(page, "dtok"), page };
  };
  const as = (v, more = "") => ({ "CF-Connecting-IP": v.ip, Cookie: [v.tok, more].filter(Boolean).join("; ") });
  const answer = { no: today, id: todayId, missed: true };
  r = await get(`/api/daily?no=${today}`);
  let d = await r.json();
  check("a new day has no answers", r.status === 200 && d.attempts === 0 && d.misses === 0, JSON.stringify(d));
  const a = await visit("203.0.113.7");
  check("/daily sets an HttpOnly token cookie for /api/daily", a.tok.length > 20 && a.page.headers.getSetCookie().some((c) => c.startsWith("dtok=") && /HttpOnly/.test(c) && /Path=\/api\/daily/.test(c) && /SameSite=Strict/.test(c)));
  r = await postDaily(answer, as(a));
  check("an answer with a token younger than 2 seconds is refused", r.status === 403);
  const b = await visit("2001:db8:0:1::1");
  const sameNet6 = await visit("2001:db8::1:abcd:0:0:2");
  const scripts = await Promise.all(Array.from({ length: 8 }, () => visit("203.0.113.7")));
  await new Promise((ok) => setTimeout(ok, 2100));
  r = await postDaily(answer, { "CF-Connecting-IP": "198.51.100.1" });
  check("an answer with no token is refused", r.status === 403);
  const forgedTok = a.tok.replace(/.$/, (c) => (c === "A" ? "B" : "A"));
  r = await postDaily(answer, { "CF-Connecting-IP": "198.51.100.1", Cookie: forgedTok });
  check("an answer with a forged token is refused", r.status === 403);
  r = await postDaily(answer, { "CF-Connecting-IP": "198.51.100.1", Cookie: "dtok=" + Buffer.from(JSON.stringify({ iat: 1, exp: 9e9 })).toString("base64url") + ".abc" });
  check("an answer with a made-up token is refused", r.status === 403);
  r = await get(`/api/daily?no=${today}`);
  d = await r.json();
  check("refused answers add nothing", d.attempts === 0, JSON.stringify(d));
  r = await postDaily(answer, as(a));
  d = await r.json();
  const dailyCookie = cookieFrom(r, "daily");
  check("an answer is counted", r.status === 200 && d.attempts === 1 && d.misses === 1 && d.counted === true, JSON.stringify(d));
  check("the daily cookie holds only the day number", dailyCookie === `daily=${today}` && r.headers.getSetCookie().some((c) => c.startsWith("daily=") && /HttpOnly/.test(c)));
  r = await postDaily({ ...answer, missed: false }, as(a, dailyCookie));
  d = await r.json();
  check("a second answer from the same browser is not counted", d.attempts === 1 && d.misses === 1 && d.counted === false, JSON.stringify(d));
  let scripted = [];
  for (const v of scripts) scripted.push(await postDaily(answer, as(v)).then((x) => x.json()));
  check("repeat posts from the same address with fresh tokens and no cookie are not counted", scripted.every((x) => x.attempts === 1 && x.counted === false), JSON.stringify(scripted.at(-1)));
  r = await postDaily({ ...answer, missed: false }, as(b));
  d = await r.json();
  check("a hit from another visitor adds an attempt and no miss", d.attempts === 2 && d.misses === 1 && d.counted === true, JSON.stringify(d));
  r = await postDaily(answer, as(sameNet6));
  d = await r.json();
  check("another address in the same IPv6 /64 is not counted", d.attempts === 2 && d.counted === false, JSON.stringify(d));
  r = await postDaily({ no: today, id: "not-today", missed: true }, as(b));
  check("an answer for another problem is refused", r.status === 422);
  r = await postDaily({ no: today, id: daily[today % daily.length], missed: true }, as(b));
  check("an answer with tomorrow's problem under today's number is refused", r.status === 422);
  r = await postDaily({ no: today + 5, id: daily[(today + 4) % daily.length], missed: true }, as(b));
  check("an answer for a far day is refused", r.status === 422);
  r = await postDaily({ no: today - 2, id: daily[(today - 3) % daily.length], missed: true }, as(b));
  check("an answer for the day before yesterday is refused", r.status === 422);
  r = await postDaily({ no: today, id: todayId, missed: "yes" }, as(b));
  check("a missed value that is not a boolean is refused", r.status === 422);
  r = await postDaily(answer, { ...as(b), Origin: "https://evil.example" });
  check("a cross-origin daily answer is refused", r.status === 403);
  r = await get(`/api/daily?no=${today}`);
  d = await r.json();
  check("the day reads back its counts", d.attempts === 2 && d.misses === 1, JSON.stringify(d));
  r = await get("/api/daily?no=abc");
  check("a bad day number is refused", r.status === 422);
  r = await get("/daily");
  check("/daily serves the daily page with no redirect", r.status === 200 && (await r.text()).includes('og:url" content="https://bigohno.dev/daily"'), String(r.status));
  r = await get("/daily?ref=share");
  check("a shared /daily link serves the daily page", r.status === 200);
  r = await get("/daily/");
  check("/daily/ goes to /daily", r.status >= 300 && r.status < 400 && new URL(r.headers.get("Location"), BASE).pathname === "/daily", `${r.status} ${r.headers.get("Location")}`);
} catch (err) {
  console.log(log);
  check("test run", false, err.stack);
} finally {
  stop();
}
console.log(failed ? `${failed} failed` : "all worker checks passed");
process.exit(failed ? 1 : 0);
