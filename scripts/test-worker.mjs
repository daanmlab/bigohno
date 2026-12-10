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
  check("result page has the account corner", html.includes('id="account"') && html.includes("/lib/account.js"));
  r = await get("/lib/account.js");
  check("the account corner script is served", r.status === 200 && (await r.text()).includes("/auth/logout"));
  r = await get("/");
  check("the app has the account corner", (await r.text()).includes('id="account"'));

  r = await get("/u/Test-User/og.png");
  const png = new Uint8Array(await r.arrayBuffer());
  check("og image is a PNG", r.status === 200 && r.headers.get("Content-Type") === "image/png" && png[1] === 0x50 && png[2] === 0x4e && png[3] === 0x47);
  if (process.env.OG_OUT) fs.writeFileSync(process.env.OG_OUT, png);

  r = await get("/u/nobody-here");
  check("an unknown login is a 404 page", r.status === 404);
  r = await get("/u/bad..name");
  check("an invalid login is a 404 page", r.status === 404);

  r = await get("/auth/logout", { method: "POST", headers: { Cookie: sess } });
  check("logout clears the session", r.status === 303 && /sess=;/.test(r.headers.get("Set-Cookie")) && /Max-Age=0/.test(r.headers.get("Set-Cookie")));
} catch (err) {
  console.log(log);
  check("test run", false, err.stack);
} finally {
  stop();
}
console.log(failed ? `${failed} failed` : "all worker checks passed");
process.exit(failed ? 1 : 0);
