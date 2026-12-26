// Daily counts: per daily number, how many answers came in and how many missed. No user data.
// Three checks stop a script from inflating the counts:
// 1. Token: GET /daily sets a signed `dtok` cookie. POST needs a valid one, at least
//    TOKEN_MIN_AGE seconds old, so a post must follow a page load.
// 2. Network: one counted answer per network per day. The key is an HMAC of the day number and
//    the IPv4 address or IPv6 /64, keyed with SESSION_SECRET. Rows older than two days go.
// 3. Browser: a `daily=<n>` cookie stops a second report from the same browser.
// The answer must name the problem of a day within one day of UTC today.
import { daily, DAILY_START } from "../problems/index.js";
import { sign, verify, readCookie, randomHex } from "./session.js";

const DAY0 = Date.parse(DAILY_START + "T00:00:00Z") / 864e5;
const todayNo = (now) => Math.floor(now / 864e5) - DAY0 + 1;
// Visitors count days by their own clock, so a number one day either side of UTC is valid.
export function validNo(no, now = Date.now()) {
  const today = todayNo(now);
  return Number.isInteger(no) && no >= 1 && no >= today - 1 && no <= today + 1;
}
export const dailyId = (no) => daily[(no - 1) % daily.length];
export const COOKIE = "daily";
export const TOKEN = "dtok";
const TOKEN_TTL = 2 * 86400;
export const TOKEN_MIN_AGE = 2;

const ROW = "SELECT attempts, misses FROM daily_counts WHERE no = ?1";
const COUNT = `INSERT INTO daily_counts (no, attempts, misses) VALUES (?1, 1, ?2)
ON CONFLICT (no) DO UPDATE SET attempts = attempts + 1, misses = misses + excluded.misses
RETURNING attempts, misses`;
const SEEN = "INSERT INTO daily_seen (key, no) VALUES (?1, ?2) ON CONFLICT (key) DO NOTHING RETURNING no";
const PRUNE = "DELETE FROM daily_seen WHERE no < ?1";

export async function readCounts(db, no) {
  const row = await db.prepare(ROW).bind(no).first();
  return { no, attempts: row ? row.attempts : 0, misses: row ? row.misses : 0 };
}
export async function addAnswer(db, no, missed) {
  const row = await db.prepare(COUNT).bind(no, missed ? 1 : 0).first();
  return { no, attempts: row.attempts, misses: row.misses };
}
export const reported = (request, no) =>
  (request.headers.get("Cookie") || "").split(/;\s*/).includes(`${COOKIE}=${no}`);

// The token cookie for GET /daily. It holds a random id and the issue time, nothing else.
export async function tokenCookie(secret, now = Date.now()) {
  const iat = Math.floor(now / 1000);
  const value = await sign({ d: randomHex(8), iat, exp: iat + TOKEN_TTL }, secret);
  return `${TOKEN}=${value}; Path=/api/daily; Max-Age=${TOKEN_TTL}; HttpOnly; Secure; SameSite=Strict`;
}
export async function validToken(request, secret, now = Date.now()) {
  const t = await verify(readCookie(request, TOKEN), secret);
  return !!t && typeof t.iat === "number" && t.iat <= now / 1000 - TOKEN_MIN_AGE;
}

// The client network: an IPv4 address as is, an IPv6 address cut to its /64.
export function network(ip) {
  if (!ip) return "";
  if (!ip.includes(":")) return ip;
  const [head, tail = ""] = ip.toLowerCase().split("::");
  const a = head ? head.split(":") : [];
  const b = tail ? tail.split(":") : [];
  const groups = ip.includes("::") ? [...a, ...Array(8 - a.length - b.length).fill("0"), ...b] : a;
  return groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":") + "::/64";
}

async function seenKey(secret, no, net) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`daily-seen|${no}|${net}`));
  return [...new Uint8Array(mac)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
// True the first time a network answers for a day, false after that.
export async function firstFromNetwork(db, secret, no, ip, now = Date.now()) {
  const [, seen] = await db.batch([
    db.prepare(PRUNE).bind(todayNo(now) - 2),
    db.prepare(SEEN).bind(await seenKey(secret, no, network(ip)), no),
  ]);
  return seen.results.length > 0;
}
