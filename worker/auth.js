// Sign in with GitHub (OAuth web flow). No scopes are requested, so the token can read only
// the public profile. The token is used once, to read the profile, and is never stored.
import { sign, verify, readCookie, cookie, randomHex } from "./session.js";
import { cleanProgress, saveUser, LOGIN_RE } from "./results.js";
import { messagePage } from "./pages.js";

const SESSION = "sess";
const STATE = "oauth";
const SESSION_DAYS = 30;

// The test script points these at a mock server through --var. Production leaves them unset.
const oauthBase = (env) => env.GITHUB_OAUTH_URL || "https://github.com";
const apiBase = (env) => env.GITHUB_API_URL || "https://api.github.com";

const ready = (env) => env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET && env.SESSION_SECRET;
const notReady = () => messagePage(503, "Sign-in is not set up yet.", "The trainer works without it.");

export async function currentUser(request, env) {
  return verify(readCookie(request, SESSION), env.SESSION_SECRET);
}

// GET /auth/login?o=hit|miss&h=<height>
// The progress so far rides in the signed state cookie, so the result page is complete on arrival.
export async function login(request, env) {
  if (!ready(env)) return notReady();
  const url = new URL(request.url);
  const h = url.searchParams.get("h");
  const progress = cleanProgress({ opener: url.searchParams.get("o") || null, height: h == null ? 0 : Number(h) });
  const state = randomHex(16);
  const value = await sign({ state, progress, exp: Math.floor(Date.now() / 1000) + 600 }, env.SESSION_SECRET);
  const to = new URL("/login/oauth/authorize", oauthBase(env));
  to.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  to.searchParams.set("redirect_uri", `${url.origin}/auth/callback`);
  to.searchParams.set("state", state);
  to.searchParams.set("allow_signup", "true");
  return new Response(null, {
    status: 302,
    headers: { Location: to.toString(), "Set-Cookie": cookie(STATE, value, { maxAge: 600, path: "/auth" }), "Cache-Control": "no-store" },
  });
}

// GET /auth/callback?code=…&state=…
export async function callback(request, env) {
  if (!ready(env)) return notReady();
  const url = new URL(request.url);
  const saved = await verify(readCookie(request, STATE), env.SESSION_SECRET);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const clearState = cookie(STATE, "", { maxAge: 0, path: "/auth" });
  if (!saved || !state || saved.state !== state || !code) {
    return messagePage(400, "Sign-in did not finish.", "The request expired or did not come from this site. Start again from the trainer.", { "Set-Cookie": clearState });
  }

  let user;
  try {
    const tokenRes = await fetch(new URL("/login/oauth/access_token", oauthBase(env)), {
      method: "POST",
      headers: { Accept: "application/json", "User-Agent": "bigohno" },
      body: new URLSearchParams({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: `${url.origin}/auth/callback` }),
    });
    const token = await tokenRes.json();
    if (!token.access_token) throw new Error(`token exchange: ${token.error || tokenRes.status}`);
    const userRes = await fetch(new URL("/user", apiBase(env)), {
      headers: { Authorization: `Bearer ${token.access_token}`, Accept: "application/vnd.github+json", "User-Agent": "bigohno" },
    });
    if (!userRes.ok) throw new Error(`user: ${userRes.status}`);
    const u = await userRes.json();
    if (!Number.isInteger(u.id) || !LOGIN_RE.test(u.login || "")) throw new Error("user: unexpected profile");
    user = { id: u.id, login: u.login, avatar_url: String(u.avatar_url || "") };
  } catch (err) {
    console.error("github sign-in failed", err.message);
    return messagePage(502, "GitHub did not answer.", "Try again in a moment.", { "Set-Cookie": clearState });
  }

  await saveUser(env.DB, user, saved.progress);
  const session = await sign({ id: user.id, login: user.login, exp: Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400 }, env.SESSION_SECRET);
  const headers = new Headers({ Location: `/u/${user.login}`, "Cache-Control": "no-store" });
  headers.append("Set-Cookie", clearState);
  headers.append("Set-Cookie", cookie(SESSION, session, { maxAge: SESSION_DAYS * 86400 }));
  return new Response(null, { status: 302, headers });
}

// POST /auth/logout (a form on the result page). GET works too, so an old link still signs out.
export function logout() {
  return new Response(null, { status: 303, headers: { Location: "/", "Set-Cookie": cookie(SESSION, "", { maxAge: 0 }), "Cache-Control": "no-store" } });
}
