// The bigohno Worker. Static assets from dist/ serve the trainer itself.
// The Worker adds: the www redirect, the index.html fallback for app paths, sign-in with GitHub,
// the progress API, the daily counts, the PostHog proxy at /relay, and the public result pages at /u/<login> with their og images.
// The trainer works without sign-in.
import { login, callback, logout, currentUser } from "./auth.js";
import { cleanProgress, saveProgress, findByLogin, findById, LOGIN_RE } from "./results.js";
import { resultPage, messagePage } from "./pages.js";
import { renderOg } from "./og.js";
import { relay, RELAY } from "./relay.js";
import { validNo, dailyId, readCounts, addAnswer, reported, COOKIE, tokenCookie, validToken, firstFromNetwork } from "./daily.js";

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname === "www.bigohno.dev") {
      url.hostname = "bigohno.dev";
      return Response.redirect(url.toString(), 301);
    }
    const { pathname } = url;
    const method = request.method;

    if (pathname === RELAY || pathname.startsWith(RELAY + "/")) return relay(request, ctx);

    if (pathname === "/auth/login" && method === "GET") return login(request, env);
    if (pathname === "/auth/callback" && method === "GET") return callback(request, env);
    if (pathname === "/auth/logout" && (method === "POST" || method === "GET")) return logout();

    if (pathname === "/api/me" && method === "GET") {
      const s = await currentUser(request, env);
      const row = s && (await findById(env.DB, s.id));
      return row ? json(row) : json({ login: null }, 401);
    }
    if (pathname === "/api/progress" && method === "POST") {
      // Same-origin only, on top of the SameSite=Lax session cookie.
      if (request.headers.get("Origin") !== url.origin) return json({ error: "origin" }, 403);
      const s = await currentUser(request, env);
      if (!s) return json({ error: "signed out" }, 401);
      let body;
      try { body = await request.json(); } catch { return json({ error: "body" }, 400); }
      const progress = cleanProgress(body);
      if (!progress) return json({ error: "out of range" }, 422);
      const row = await saveProgress(env.DB, s.id, progress);
      return row ? json(row) : json({ error: "no result row" }, 404);
    }

    // The daily counts. GET reads a day; POST adds one answer, once per network and browser per day.
    if (pathname === "/api/daily" && method === "GET") {
      const no = Number(url.searchParams.get("no"));
      if (!validNo(no)) return json({ error: "day" }, 422);
      return json(await readCounts(env.DB, no));
    }
    if (pathname === "/api/daily" && method === "POST") {
      if (request.headers.get("Origin") !== url.origin) return json({ error: "origin" }, 403);
      let body;
      try { body = await request.json(); } catch { return json({ error: "body" }, 400); }
      const no = body && body.no;
      if (!validNo(no) || body.id !== dailyId(no) || typeof body.missed !== "boolean") return json({ error: "out of range" }, 422);
      if (!env.SESSION_SECRET) return json({ error: "not set up" }, 503);
      if (!(await validToken(request, env.SESSION_SECRET))) return json({ error: "token" }, 403);
      if (reported(request, no)) return json({ ...(await readCounts(env.DB, no)), counted: false });
      const ip = request.headers.get("CF-Connecting-IP") || "";
      const first = await firstFromNetwork(env.DB, env.SESSION_SECRET, no, ip);
      const res = json(first ? { ...(await addAnswer(env.DB, no, body.missed)), counted: true } : { ...(await readCounts(env.DB, no)), counted: false });
      res.headers.append("Set-Cookie", `${COOKIE}=${no}; Path=/api/daily; Max-Age=172800; HttpOnly; Secure; SameSite=Strict`);
      return res;
    }

    const page = pathname.match(/^\/u\/([^/]+)(\/og\.png)?\/?$/);
    if (page && (method === "GET" || method === "HEAD")) {
      const name = decodeURIComponent(page[1]);
      if (!LOGIN_RE.test(name)) return messagePage(404, "No result at this address.", "");
      const row = await findByLogin(env.DB, name);
      if (!row) return messagePage(404, `@${name} has not shared a result.`, "Results appear here after a sign-in with GitHub.");
      if (page[2]) return ogImage(request, row, ctx);
      // One address per user: send /u/Name and /u/name/ to the login's own spelling.
      if (name !== row.login || pathname.endsWith("/")) return Response.redirect(`${url.origin}/u/${row.login}`, 301);
      const s = await currentUser(request, env);
      const own = !!s && s.id === row.github_id;
      return new Response(resultPage(row, { own }), {
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": own ? "private, no-store" : "public, max-age=60", Vary: "Cookie", "X-Robots-Tag": "noindex" },
      });
    }

    // Static files first. The app's own paths fall back to index.html; the app routes them.
    const res = await env.ASSETS.fetch(request);
    // The daily page hands out the token that POST /api/daily needs.
    if (pathname === "/daily" && res.status === 200 && env.SESSION_SECRET) {
      const out = new Response(res.body, res);
      out.headers.append("Set-Cookie", await tokenCookie(env.SESSION_SECRET));
      out.headers.set("Cache-Control", "private, no-cache");
      return out;
    }
    if (res.status !== 404) return withCache(pathname, res);
    if (APP_PATH.test(pathname) && (method === "GET" || method === "HEAD")) return env.ASSETS.fetch(new Request(`${url.origin}/`, request));
    return messagePage(404, "Nothing at this address.", "");
  },
};

// Static assets revalidate by ETag on every load by default. Files that never change under
// the same name get a long browser cache. Code (HTML, JS, CSS) keeps the default, so a deploy
// shows at once and the module files never mix versions.
const LONG_CACHE = [
  [/^\/assets\/fonts\//, "public, max-age=31536000, immutable"],
  [/^\/vendor\//, "public, max-age=2592000, stale-while-revalidate=86400"],
  [/^\/assets\/.+\.(png|svg)$/, "public, max-age=86400, stale-while-revalidate=604800"],
  [/^\/(robots\.txt|sitemap\.xml)$/, "public, max-age=3600"],
];
function withCache(pathname, res) {
  const rule = res.status === 200 && LONG_CACHE.find(([re]) => re.test(pathname));
  if (!rule) return res;
  const out = new Response(res.body, res);
  out.headers.set("Cache-Control", rule[1]);
  return out;
}

// Paths the app routes in the browser (see parsePath in app.js). /p/<id>/ pages are real files.
const APP_PATH = /^\/rewrite(?:\/[\w-]+)?\/?$/;

// The image URL carries ?v=<updated_at>, so a cached copy is right until the result changes.
async function ogImage(request, row, ctx) {
  const url = new URL(request.url);
  const key = new Request(`${url.origin}/u/${row.login}/og.png?v=${row.updated_at}`);
  const cache = caches.default;
  const hit = await cache.match(key);
  if (hit) return hit;
  const png = await renderOg(row);
  const res = new Response(png, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } });
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
